import SiteNote from '../components/SiteNote'

const sections = [
  [
    'Using the quote form',
    'The form prepares a message on your device using your name, company, email address, requirements and optional phone number. You can edit the message before sending it.',
  ],
  [
    'Opening or copying a draft',
    'Opening a draft passes your request to your email app. Copy request puts the text on your clipboard. To share the request with TEC, send it from your email account.',
  ],
  [
    'Drawings and attachments',
    'Add files in your email app. Check that you have permission to share any drawings, specifications or other project details you include.',
  ],
  [
    'External services',
    'The map link opens Google Maps with our business address. Your browser and chosen email app handle their own history and saved drafts.',
  ],
]

export default function Privacy() {
  return (
    <SiteNote
      heading="Privacy"
      summary="How your details move from the enquiry form to your email app."
      sections={sections}
    />
  )
}
