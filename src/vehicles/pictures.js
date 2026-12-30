// Vehicle pictures come from the War Thunder Wiki, by the vehicle's id. If the wiki
// moves them, change the address here.
const WIKI_PICTURES = 'https://static.encyclopedia.warthunder.com'

export const largeWikiPicture = (id) => `${WIKI_PICTURES}/images/${id}.png`
export const smallWikiPicture = (id) => `${WIKI_PICTURES}/slots/${id}.png`
