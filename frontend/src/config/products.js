// These are enquiry prompts. TEC confirms the model, specification and
// availability of any item with the buyer.
export const productLines = [
  {
    id: 'automation',
    name: 'Instrumentation',
    example: 'Pressure transmitter',
    shortName: 'Instrumentation',
    image: 'satin-meter',
    detail: 'Pressure transmitters, controllers and industrial sensors.',
    highlights: ['Model number', 'Range', 'Output signal', 'Connection'],
    keywords: 'automation pressure sensor control measurement gauge process flow meter',
    guide: 'Include a clear nameplate photo if you are replacing an instrument.',
  },
  {
    id: 'cables',
    name: 'Cables & wiring',
    example: 'Armoured power cable',
    shortName: 'Cables',
    image: 'satin-cable',
    detail: 'Armoured, flexible and screened instrumentation cables.',
    highlights: ['Cable type', 'Core count', 'Size in mm²', 'Length in metres'],
    keywords: 'wire conductor power copper armoured instrument wiring screen control cable',
    guide: 'Mention the jacket material and the lengths you need on each drum.',
  },
  {
    id: 'earthing',
    name: 'Tanker earthing',
    example: 'Earthing clamp',
    shortName: 'Earthing',
    image: 'satin-earthing',
    detail: 'Grounding monitors, bonding cables and earthing clamps.',
    highlights: ['Monitor model', 'Clamp type', 'Cable length'],
    keywords: 'grounding static bonding tanker terminal tank loading earth clamp',
    guide: 'Tell us whether you need the full assembly or a replacement clamp, cable or monitor.',
  },
  {
    id: 'safety',
    name: 'Lockout & tagout',
    example: 'Lockout padlock',
    shortName: 'Safety',
    image: 'satin-lock',
    detail: 'Safety padlocks, isolation hasps and lockout tags.',
    highlights: ['Shackle size', 'Hasp type', 'Quantity'],
    keywords: 'loto lock out tag out padlock safety isolation hasp',
    guide: 'For a set of locks, specify the key arrangement and any colour requirements.',
  },
  {
    id: 'piping',
    name: 'Electrical piping',
    example: 'Steel conduit',
    shortName: 'Piping',
    image: 'satin-pipes',
    detail: 'Conduits, fittings and supports for cable runs.',
    highlights: ['Diameter', 'Material', 'Fitting type', 'Quantity'],
    keywords: 'conduit pipe electrical piping fittings support sleeve thread',
    guide: 'For replacement fittings, include the thread type or a reference drawing if available.',
  },
]

export const cables = productLines.find((line) => line.id === 'cables')

export const catalogue = [
  ...productLines,
  {
    id: 'electrical',
    name: 'Electrical equipment',
    example: 'Motor contactor',
    shortName: 'Electrical',
    image: 'contactor',
    detail: 'Contactors and electrical components for industrial control panels.',
    highlights: ['Make', 'Part number', 'Electrical rating', 'Quantity'],
    keywords: 'electrical panel contactor switch relay breaker control voltage current',
    guide: 'Share the manufacturer’s part number and a photo of the rating label.',
  },
].map((line) => ({ ...line, src: '/media/' + line.image + '.webp' }))
