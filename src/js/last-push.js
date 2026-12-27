// footer "last push" tracker: shows the date of the latest push to the site.
// __LAST_PUSH__ is filled in at build time by vite.config.js.
const el = document.getElementById('last-push')
if (el && typeof __LAST_PUSH__ !== 'undefined') {
  const d = new Date(__LAST_PUSH__)
  if (!isNaN(d)) {
    const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).toLowerCase()
    const days = Math.floor((Date.now() - d) / 86400000)
    const ago = days <= 0 ? 'today' : days === 1 ? 'yesterday' : days < 30 ? `${days} days ago` : ''
    el.dateTime = d.toISOString()
    el.textContent = ago ? `${date} (${ago})` : date
    el.title = d.toLocaleString()
  }
}
