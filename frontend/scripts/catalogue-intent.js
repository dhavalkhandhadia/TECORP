// Inlined only in the static catalogue, before its buttons become visible.
// Remember the latest choice until React can handle it. Never replay a
// synthetic click or intercept normal navigation to a product guide.
export function rememberQuickView() {
  let intent
  function capture(event) {
    const button = event.target.closest?.('button.family')
    intent = button ? { id: button.id, keyboard: event.detail === 0 } : null
  }
  function cancel(event) {
    if (event.key === 'Escape') intent = null
  }
  document.addEventListener('click', capture, true)
  document.addEventListener('keydown', cancel, true)
  window.takeTecQuickView = () => {
    document.removeEventListener('click', capture, true)
    document.removeEventListener('keydown', cancel, true)
    delete window.takeTecQuickView
    return intent
  }
}
