// A single illustrative part. Never mix example records into a visitor's RFQ.
export const batch = 'CB-0472'
export const otherBatch = 'CB-0742'
export const records = [
  {
    step: 'Drum',
    paper: 'Specs',
    title: 'Cable datasheet',
    reference: 'DS · 01',
    tag: 'Cable drum',
    field: 'Drum ID',
    number: 'D–018',
    icon: 'package',
    trace: 'Drag the tag to follow the sample batch.',
    tip: 'Does the datasheet match the drum?',
  },
  {
    step: 'Test',
    paper: 'Certificate',
    title: 'Test certificate',
    reference: 'TC · 02',
    tag: 'Test record',
    field: 'Certificate',
    number: 'TC–118',
    icon: 'stamp',
    trace: 'Find ' + batch + ' on the test certificate.',
    tip: 'Does the certificate cover this batch?',
  },
  {
    step: 'Delivery',
    paper: 'Receipt',
    title: 'Delivery note',
    reference: 'DN · 03',
    tag: 'Site receipt',
    field: 'Drum ID',
    number: 'D–018',
    icon: 'truck',
    trace: 'Check the drum ID on the delivery note.',
    tip: 'Is this the same batch on the delivery note?',
  },
]

export const sampleRows = [
  [
    ['Type', 'Control'],
    ['Cores', '4'],
    ['Size', '2.5 mm²'],
    ['Jacket', 'PVC'],
  ],
  [
    ['Report', 'TC–118'],
    ['Drum ID', 'D–018'],
    ['Sample', 'Cable'],
    ['Type', 'Control'],
  ],
  [
    ['Item', 'Control cable'],
    ['Drum', 'D–018'],
    ['Length', '100 m'],
    ['Drums', '1'],
  ],
]
