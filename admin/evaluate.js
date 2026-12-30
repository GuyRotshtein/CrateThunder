// Works out what the crate files contain without running them, and remembers where each
// item is written, so the admin page can change that exact spot. It understands the kind of
// code the crate files use: lists, objects, spreads, small functions and imports.
import { posix } from 'node:path'
import { parseAst } from 'vite'

// `sources` has the text of each file by its path, such as 'src/crates/split.js'.
export function createEvaluator(sources) {
  const modules = new Map()
  // For a list: where each of its items comes from. See `originsOf`.
  const origins = new WeakMap()
  // For an object: the file and place it's written in.
  const definitions = new WeakMap()

  function fail(node, file, what) {
    const line = sources[file].slice(0, node.start).split('\n').length
    throw new Error(`${file}, line ${line}: the admin page can't read ${what}.`)
  }

  function load(file) {
    if (modules.has(file)) return modules.get(file)
    if (sources[file] === undefined) throw new Error(`${file} doesn't exist.`)
    let ast
    try {
      ast = parseAst(sources[file])
    } catch (error) {
      throw new Error(`${file} has a mistake in its code: ${error.message}`)
    }
    const module = { ast, scope: new Map(), exports: new Map() }
    modules.set(file, module)

    const declare = (node) => {
      if (node.type === 'FunctionDeclaration') {
        const value = makeFunction(node, module.scope, file)
        module.scope.set(node.id.name, () => value)
        return [node.id.name]
      }
      if (node.type !== 'VariableDeclaration') return []
      return node.declarations.map(({ id, init }) => {
        if (id.type !== 'Identifier') fail(id, file, 'this declaration')
        let result
        module.scope.set(id.name, () => {
          result ??= { value: evaluate(init, module.scope, file) }
          return result.value
        })
        return id.name
      })
    }

    for (const node of ast.body) {
      if (node.type === 'ImportDeclaration') {
        const from = posix.join(posix.dirname(file), node.source.value)
        for (const { type, local, imported } of node.specifiers) {
          if (type === 'ImportNamespaceSpecifier') fail(node, file, 'this import')
          const name = type === 'ImportDefaultSpecifier' ? 'default' : imported.name
          module.scope.set(local.name, () => read(from, name))
        }
      } else if (node.type === 'ExportDefaultDeclaration') {
        module.exports.set('default', () => evaluate(node.declaration, module.scope, file))
      } else if (node.type === 'ExportNamedDeclaration' && !node.source) {
        const names = node.declaration ? declare(node.declaration) : []
        for (const name of names) module.exports.set(name, module.scope.get(name))
        for (const { local, exported } of node.specifiers) {
          module.exports.set(exported.name, () => module.scope.get(local.name)())
        }
      } else {
        declare(node)
      }
    }
    return module
  }

  function read(file, name) {
    const get = load(file).exports.get(name)
    if (!get) throw new Error(`${file} doesn't export "${name}".`)
    return get()
  }

  function makeFunction({ params, body }, scope, file) {
    return (...args) => {
      const inner = new Map(scope)
      params.forEach((param, index) => {
        if (param.type !== 'Identifier') fail(param, file, 'this function')
        inner.set(param.name, () => args[index])
      })
      if (body.type !== 'BlockStatement') return evaluate(body, inner, file)
      const [statement] = body.body
      if (body.body.length !== 1 || statement.type !== 'ReturnStatement') {
        fail(body, file, 'this function')
      }
      return evaluate(statement.argument, inner, file)
    }
  }

  function evaluateList(node, scope, file) {
    const list = []
    const places = []
    node.elements.forEach((element) => {
      if (!element) fail(node, file, 'a list with a gap in it')
      if (element.type === 'SpreadElement') {
        const inner = evaluate(element.argument, scope, file)
        if (!Array.isArray(inner)) fail(element, file, 'this list')
        list.push(...inner)
        places.push(...(origins.get(inner) ?? inner.map(() => null)))
        return
      }
      const value = evaluate(element, scope, file)
      const isText = element.type === 'Literal' && typeof value === 'string'
      list.push(value)
      places.push({
        file,
        list: node,
        element,
        definition: isText ? { file, node: element } : definitions.get(value),
        text: isText ? value : undefined,
      })
    })
    origins.set(list, places)
    return list
  }

  function evaluateCall(node, scope, file) {
    const { callee } = node
    const args = node.arguments.map((argument) => evaluate(argument, scope, file))
    if (callee.type === 'MemberExpression' && !callee.computed && callee.property.name === 'map') {
      const list = evaluate(callee.object, scope, file)
      if (!Array.isArray(list) || typeof args[0] !== 'function') fail(node, file, 'this code')
      const result = list.map((item, index) => args[0](item, index))
      // Each result still comes from the same place as the item it was made from.
      origins.set(result, origins.get(list))
      return result
    }
    if (callee.type !== 'Identifier') fail(node, file, 'this code')
    const run = evaluate(callee, scope, file)
    if (typeof run !== 'function') fail(node, file, `"${callee.name}"`)
    const result = run(...args)
    if (callee.name === 'split' && Array.isArray(result)) {
      const share = { file, node: node.arguments[0], chance: args[0] }
      const shared = [...result]
      origins.set(shared, (origins.get(result) ?? []).map((place) => place && { ...place, share }))
      return shared
    }
    return result
  }

  function evaluate(node, scope, file) {
    const inner = (child) => evaluate(child, scope, file)
    switch (node?.type) {
      case 'Literal':
        return node.value
      case 'ParenthesizedExpression':
        return inner(node.expression)
      case 'TemplateLiteral':
        return node.quasis.reduce(
          (text, quasi, index) =>
            text +
            quasi.value.cooked +
            (index < node.expressions.length ? inner(node.expressions[index]) : ''),
          '',
        )
      case 'Identifier':
        if (node.name === 'undefined') return undefined
        if (!scope.has(node.name)) fail(node, file, `"${node.name}"`)
        return scope.get(node.name)()
      case 'ArrayExpression':
        return evaluateList(node, scope, file)
      case 'ObjectExpression': {
        const object = {}
        for (const property of node.properties) {
          if (property.type === 'SpreadElement') {
            Object.assign(object, inner(property.argument))
            continue
          }
          if (property.computed) fail(property, file, 'this field')
          object[property.key.name ?? property.key.value] = inner(property.value)
        }
        definitions.set(object, { file, node })
        return object
      }
      case 'UnaryExpression':
        if (node.operator !== '-') return fail(node, file, 'this code')
        return -inner(node.argument)
      case 'BinaryExpression': {
        const [left, right] = [inner(node.left), inner(node.right)]
        if (node.operator === '+') return left + right
        if (node.operator === '-') return left - right
        if (node.operator === '*') return left * right
        if (node.operator === '/') return left / right
        return fail(node, file, 'this code')
      }
      case 'MemberExpression': {
        const object = inner(node.object)
        const key = node.computed ? inner(node.property) : node.property.name
        if (!object || !Object.hasOwn(object, key)) fail(node, file, 'this code')
        return object[key]
      }
      case 'ArrowFunctionExpression':
        return makeFunction(node, scope, file)
      case 'CallExpression':
        return evaluateCall(node, scope, file)
      default:
        return fail(node, file, 'this code')
    }
  }

  return {
    read,
    // Per item: the list and element it's written as, the object or text that defines it,
    // and the `split` call that gives it its chance, if any.
    originsOf: (list) => origins.get(list) ?? list.map(() => null),
    definitionOf: (object) => definitions.get(object),
    // The name of the constant that a list is written in, such as 'aircraftSkins'.
    nameOf(file, list) {
      for (const node of load(file).ast.body) {
        const { declarations = [] } = node.declaration ?? node
        const found = declarations.find(({ start, end }) => start <= list.start && list.end <= end)
        if (found) return found.id.name
      }
      return undefined
    },
  }
}
