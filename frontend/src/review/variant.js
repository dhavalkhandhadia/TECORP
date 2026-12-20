// Addressable review versions keep the site's navigation, history and assets
// working without cookies or a global feature flag shared between tabs.
export const reviewBase = /^\/review\/[ab](?=\/|$)/.exec(window.location.pathname)?.[0]
export const original = reviewBase === '/review/a'
export const comparison = /^\/compare\/?$/.test(window.location.pathname)
