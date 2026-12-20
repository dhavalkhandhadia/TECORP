import SiteNote from '../components/SiteNote'

const sections = [
  [
    'Product information',
    'The illustrations and product families are examples. Ask TEC to confirm the exact model, technical specifications, available documents and price for your requirement.',
  ],
  [
    'Delivery targets',
    'The dial lets you request a delivery timeframe. Confirm availability and delivery arrangements with TEC before making plans for your site.',
  ],
  [
    'Interactive examples',
    'The routes, instrument readings, batch records and order walkthrough are illustrative. They do not identify live shipments or certify individual products.',
  ],
  [
    'Enquiries and orders',
    'The quote form prepares an email draft. Sending an enquiry asks TEC for a quotation. Review the applicable commercial terms and confirm the order separately with TEC.',
  ],
]

export default function Terms() {
  return (
    <SiteNote
      heading="Using this site"
      summary="What the product catalogue, sourcing examples and quote form can help you do."
      sections={sections}
    />
  )
}
