export function getPrimaryEmailText(value: string) {
  const html = getPrimaryEmailHtml(value)
  return htmlToPlainText(html)
}

export function getPrimaryEmailHtml(value: string) {
  if (!value.trim()) return '<p>No email body captured.</p>'
  if (typeof DOMParser === 'undefined') {
    return `<p>${escapeHtml(value)}</p>`
  }

  const document = new DOMParser().parseFromString(value, 'text/html')
  const source = document.body.querySelector('.ck-content') ?? document.body
  const container = document.createElement('div')
  const children = Array.from(source.childNodes)

  for (const child of children) {
    const text = child.textContent?.replace(/\s+/g, ' ').trim() ?? ''
    if (isQuotedThreadMarker(text)) break
    container.appendChild(child.cloneNode(true))
  }

  const html = container.innerHTML.trim()
  return html || '<p>No email body captured.</p>'
}

export function htmlToPlainText(value: string) {
  if (!value.trim()) return ''
  if (typeof DOMParser === 'undefined') return value
  const document = new DOMParser().parseFromString(value, 'text/html')
  return document.body.textContent?.replace(/\s+/g, ' ').trim() ?? ''
}

export function isQuotedThreadMarker(value: string) {
  if (!value) return false
  return [
    /\bFrom:\s/i,
    /\bSent:\s/i,
    /\bSubject:\s/i,
    /-{2,}\s*Original Message\s*-{2,}/i,
    /\bCAUTION:\s*External Email/i,
    /\bExternal Email\b/i,
  ].some((marker) => marker.test(value))
}

export function escapeHtml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function extractEmailAddress(value: string) {
  const match = value.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)
  return match?.[0] ?? ''
}

