import { Link } from 'react-router-dom'
import { catalogue } from '../config/products'
import { pages } from '../config/search'
import Icon from '../components/SourcingIcon'
import CatalogueImage from '../components/CatalogueImage'
import MediaImage from '../components/MediaImage'
import './supply.css'

// Purchasing prompts only. Never turn an illustration into a specification
// or silently add example quantities to the customer's enquiry.
const guides = {
  automation: {
    heading: 'Pressure transmitters, sensors and controllers',
    intro:
      'Replacing an instrument on a process line? Send TEC the full model code and a nameplate photo. We can check the instrument against your requirement and look for sourcing options in India and overseas.',
    notes: [
      [
        'Pressure transmitters',
        'Copy the lower and upper range values with their units. Include the output signal and the process connection exactly as printed on the label or drawing.',
      ],
      [
        'Industrial sensors',
        'Tell us what the sensor measures. Add the probe dimensions, cable or connector details and the manufacturer’s reference if available.',
      ],
      [
        'Controllers',
        'For a panel controller, share the input and output types, supply voltage and panel cut-out dimensions. Include any suffix that follows the base model number.',
      ],
    ],
    question: 'What if the nameplate is worn?',
    answer:
      'An earlier purchase order or a datasheet can help identify the model. Mark any uncertain characters in the code so we can check them with you.',
    station: [1, 'See the pressure transmitter'],
    related: ['cables', 'electrical'],
  },
  cables: {
    heading: 'Armoured power and instrumentation cables',
    intro:
      'Send your cable schedule to our Valsad team. List each size and construction on a separate line so we can check the required lengths, drum split and documentation.',
    notes: [
      [
        'Armoured power cable',
        'Include the number of cores, conductor material and cross-section in mm². Copy the voltage grade, insulation, armour and outer sheath from your specification.',
      ],
      [
        'Screened instrumentation cable',
        'Identify pairs or triads, the conductor size and whether the drawing calls for individual screens, an overall screen or both.',
      ],
      [
        'Flexible wiring',
        'Specify the number and size of cores, the jacket material and the length of each run. For a replacement, a clear photo of the sheath marking is useful.',
      ],
    ],
    question: 'Is the total cable length enough?',
    answer:
      'If a run must be continuous, list its length separately. Two 50 m lengths and one 100 m length have the same total, but they are different requests. Include a drum schedule if you have one.',
    station: null,
    related: ['piping', 'automation'],
  },
  earthing: {
    heading: 'Tanker earthing systems and clamps',
    intro:
      'For a tanker loading point, tell us whether you need a complete earthing system or a replacement monitor, clamp or bonding cable. TEC can check the requested parts against the existing equipment reference.',
    notes: [
      [
        'Grounding monitors',
        'Send the manufacturer, model, supply details and the equipment reference from the loading point. List any documentation required by your site.',
      ],
      [
        'Earthing clamps',
        'Include the clamp reference and photos of the jaws and cable termination. Mention whether the cable needs to be supplied with the clamp.',
      ],
      [
        'Bonding cables',
        'Specify the length and both end connections. For a coiled lead, include the length convention shown in your existing specification.',
      ],
    ],
    question: 'Can I enquire about a clamp on its own?',
    answer:
      'Yes. Include the monitor model and the existing clamp reference so the enquiry covers the right assembly. Ask your site engineer to confirm compatibility before accepting a substitution.',
    station: [3, 'Explore the tanker loading point'],
    related: ['safety', 'cables'],
  },
  safety: {
    heading: 'Lockout tagout supplies',
    intro:
      'Prepare a lockout tagout (LOTO) enquiry for maintenance teams. TEC sources safety padlocks, isolation hasps and tags. A list by work area helps separate items that look alike but have different requirements.',
    notes: [
      [
        'Safety padlocks',
        'List the shackle diameter, clearance and material. Separate quantities by colour and specify the key arrangement from your site’s lock schedule.',
      ],
      [
        'Isolation hasps',
        'Include the opening dimensions, material and number of padlock positions. Add a drawing or the existing product code for a replacement.',
      ],
      [
        'Lockout tags',
        'Send the wording, language and quantity for each tag type. Include any numbering, writing space or fixing details required by your procedure.',
      ],
    ],
    question: 'How should I request a mixed set?',
    answer:
      'Group the list by department or isolation point. For each group, show the number of locks, hasps and tags separately. Keep key arrangements and identification requirements attached to the relevant line.',
    station: [2, 'View the manufacturing example'],
    related: ['electrical', 'earthing'],
  },
  piping: {
    heading: 'Electrical conduit and fittings',
    intro:
      'TEC supplies electrical piping, conduit fittings and supports for industrial cable runs. Send a drawing or a list of lengths and fittings so we can check the items together.',
    notes: [
      [
        'Conduit lengths',
        'List each nominal size, material and finish separately. Include the required length per piece and number of pieces, or the total run length if the split is flexible.',
      ],
      [
        'Couplings and fittings',
        'Give a count for each fitting type and size. For a reducer, include both end sizes. A thread marking or outline drawing helps identify a replacement.',
      ],
      [
        'Supports',
        'Describe the mounting arrangement and include the conduit outside diameter and fixing dimensions from the drawing. List quantities by support type.',
      ],
    ],
    question: 'What if the drawing uses a different size description?',
    answer:
      'Send the drawing as supplied and keep the units beside each dimension. Label nominal sizes and measured outside diameters separately so they can be checked before quotation.',
    station: null,
    related: ['cables', 'electrical'],
  },
  electrical: {
    heading: 'Motor contactors and panel components',
    intro:
      'Looking for a replacement contactor or an electrical component for a control panel? Share the part number and rating label with TEC in Valsad so we can check the exact model and requested accessories.',
    notes: [
      [
        'Motor contactors',
        'Include the manufacturer, complete model code, number of poles and the rating from the label. Record the coil voltage and AC or DC marking separately.',
      ],
      [
        'Auxiliary contacts',
        'List the contact arrangement and any accessory codes shown on the existing unit. Say whether the enquiry is for the contactor alone or the complete assembly.',
      ],
      [
        'Panel replacements',
        'A photo of the mounting and terminal layout helps identify the required format. Send the relevant section of the bill of materials for several panel items.',
      ],
    ],
    question: 'Can I request the original make only?',
    answer:
      'Yes. Mark the manufacturer and full part number as mandatory. If you are open to alternatives, list which ratings, dimensions and connections your engineering team needs to review.',
    station: [4, 'Explore the pump room'],
    related: ['automation', 'safety'],
  },
  sourcing: {
    heading: 'Global sourcing for industrial spares',
    intro:
      'Have a part number but no clear source? Thakkar Engineering Corporation in Valsad, Gujarat checks Indian and overseas supply options for industrial electrical parts, instrumentation and related equipment.',
    notes: [
      [
        'Identify the part',
        'Send the make, full ordering code and quantity for each item. Include a nameplate photo, datasheet or previous order reference for a hard-to-identify spare.',
      ],
      [
        'Set the limits',
        'Mark each item as exact model only or open to alternatives. If the original has been discontinued, tell us which specifications and documents your engineering team needs to compare a replacement.',
      ],
      [
        'Compare the offer',
        'Include your delivery location, PIN code and required date. When reviewing a quotation, compare the offered part number, quantity, price, lead time and included documents against each line of your request.',
      ],
    ],
    question: 'Can I send one bill of materials for several product families?',
    answer:
      'Yes. Keep your original line numbers and flag urgent items. If two machines use similar parts with different suffixes, give each variant its own line. Attach the list in your email app before sending.',
    station: null,
    related: ['automation', 'electrical', 'cables', 'earthing', 'safety', 'piping'],
  },
}

function Related({ ids }) {
  return (
    <nav className="spec-related" aria-label="Related supplies">
      {ids.map((id) => {
        const part = catalogue.find((item) => item.id === id)
        return (
          <Link key={id} to={part.path}>
            <CatalogueImage group={part} miniature loading="lazy" />
            <span>{pages[part.path].label}</span>
            <Icon name="arrow" size={19} />
          </Link>
        )
      })}
    </nav>
  )
}

export default function Supply({ group }) {
  const guide = guides[group?.id || 'sourcing']
  const request = group
    ? { product: group.name, fields: [...new Set([...group.highlights, 'Quantity', 'Delivery location'])] }
    : {
        item: 'Global sourcing',
        fields: ['Make and part number', 'Quantity', 'Delivery location', 'Required date'],
      }
  return (
    <main className="wrap supply-page">
      <nav className="spec-crumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <Icon name="chevron" size={14} />
        {group && (
          <>
            <Link to="/products">Products</Link>
            <Icon name="chevron" size={14} />
          </>
        )}
        <span aria-current="page">{group?.name || 'Global sourcing'}</span>
      </nav>
      <section className="spec-intro">
        <div>
          <h1 className="page-heading">{guide.heading}</h1>
          <p className="page-lead">{guide.intro}</p>
          <div className="actions">
            <Link className="site-button" to="/quote" state={request}>
              Request a quote <Icon name="arrow" size={18} />
            </Link>
            <Link className="text-link" to="/resources" state={{ product: group?.name }}>
              Parts list template <Icon name="open" size={16} />
            </Link>
          </div>
        </div>
        <div className="spec-image" data-item={group?.id}>
          {group ? (
            <CatalogueImage
              group={group}
              alt={group.example}
              fetchPriority="high"
              sizes="(max-width: 740px) 76vw, (max-width: 1340px) 38vw, 510px"
            />
          ) : (
            <MediaImage
              src="/media/catalogue/case-620.webp"
              srcSet="/media/catalogue/case-620.webp 620w, /media/catalogue/case-1120.webp 1120w"
              sizes="(max-width: 740px) 76vw, 42vw"
              width="1312"
              height="1199"
              alt="Industrial supplies including a transmitter, earthing clamp and safety padlock"
              fetchPriority="high"
            />
          )}
        </div>
      </section>
      <section className="spec-notes">
        <div>
          <h2>{group ? 'What to include' : 'Sourcing a part'}</h2>
          {guide.station ? (
            <Link className="text-link" to={'/industries#plant-' + guide.station[0]}>
              {guide.station[1]} <Icon name="open" size={16} />
            </Link>
          ) : (
            <Link className="text-link" to="/compliance">
              Sample product documents <Icon name="open" size={16} />
            </Link>
          )}
        </div>
        <div>
          {guide.notes.map(([title, text]) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </section>
          ))}
          <section>
            <h3>{guide.question}</h3>
            <p>{guide.answer}</p>
          </section>
        </div>
      </section>
      <Related ids={guide.related} />
      <section className="page-next">
        <div>
          <h2>{group ? 'Looking for a specific make?' : 'Ready to send a parts list?'}</h2>
          <p>
            {group
              ? 'Ask us to check local and imported options.'
              : 'Include the delivery location and any documents you need.'}
          </p>
        </div>
        {group ? (
          <Link className="text-link" to="/global-sourcing">
            Global sourcing <Icon name="arrow" size={19} />
          </Link>
        ) : (
          <Link className="site-button" to="/quote" state={request}>
            Start an enquiry <Icon name="arrow" size={19} />
          </Link>
        )}
      </section>
    </main>
  )
}
