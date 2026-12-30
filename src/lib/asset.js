// Vite serves public/ at the build base, so every public asset must go through
// this: a bare "/img/x.webp" 404s when the site is deployed under /<repo>/.
const BASE = import.meta.env.BASE_URL || '/'
export const asset = (p) => `${BASE.replace(/\/$/, '')}/${String(p).replace(/^\//, '')}`
