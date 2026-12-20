import { salesEmail } from './contact.js'
import { cables } from './products.js'

// Only choices made in the buyer's own enquiry are transferred. The illustrative
// readings, part numbers and paperwork have no path to the email draft.
export function requirementsFrom(state, selection = {}) {
  if (state?.brief) return state.brief
  const product = state?.product || (!state?.item && selection.product)
  // A request started directly from a different product or search result
  // replaces the selection on the home page. A blank template stays blank.
  const includeLength = selection.cableLength && !state?.item && (!state?.product || product === cables.name)
  const lengthField = 'Length in metres'
  const fields = state?.fields || []
  return [
    product && 'Product group: ' + product,
    state?.item && 'Item: ' + state.item,
    state?.application && 'Application: ' + state.application,
    ...fields.map(
      (field) => field + ': ' + (field === lengthField && includeLength ? selection.cableLength : ''),
    ),
    includeLength && !state?.fields && 'Cable length: ' + selection.cableLength + ' m',
    selection.alternatives != null &&
      (selection.alternatives ? 'Part matching: Alternatives welcome' : 'Part matching: Exact model only'),
    selection.timing && 'Requested delivery: ' + selection.timing,
  ]
    .filter(Boolean)
    .join('\n')
}

export function emailDraft({ requirements, name, company, email, phone }) {
  const body = [
    'Please quote for the following requirements.',
    '',
    requirements.trim(),
    '',
    name.trim(),
    company.trim(),
    email.trim(),
    phone.trim(),
  ]
    .join('\n')
    .trim()
    .replace(/\r?\n/g, '\r\n')
  const subject = 'Quote request from ' + company.trim().replace(/[\r\n]+/g, ' ')
  const href =
    'mailto:' + salesEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  return { body, href }
}
