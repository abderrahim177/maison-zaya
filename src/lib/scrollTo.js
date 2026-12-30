// In-page anchors must not touch location.hash: the site runs on HashRouter,
// so a "#details" hash would be read as a route and thrown back to "/".
export function jumpTo(href) {
  return (e) => {
    if (!href || !href.startsWith('#') || href.startsWith('#/')) return
    const el = document.querySelector(href)
    if (!el) return
    e.preventDefault()
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}
