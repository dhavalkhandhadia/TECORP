// Addressable review versions keep the site's navigation, history and assets
// working without cookies or a global feature flag shared between tabs.
const path = typeof window === 'undefined' ? '/' : window.location.pathname
export const reviewBase = /^\/review\/[ab](?=\/|$)/.exec(path)?.[0]
export const original = reviewBase === '/review/a'
export const comparison = /^\/compare\/?$/.test(path)
