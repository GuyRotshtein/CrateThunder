import { lazy } from 'react'

// Only in "npm run dev", which can change the files. The built site doesn't have it.
export const AdminPage = import.meta.env.DEV ? lazy(() => import('./AdminPage.jsx')) : null
