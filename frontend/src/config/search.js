import { businessName, salesEmail, postalAddress, mapUrl } from './contact.js'
import { catalogue } from './products.js'

// One production origin for every canonical, structured record and sitemap URL.
export const origin = 'https://tecorp.vercel.app'
export const absolute = (path) => new URL(path, origin).href

function page(title, description, label, image = 'supply', type = 'WebPage') {
  return { title, description, label, image, type }
}

const families = {
  automation: page(
    'Industrial Instrumentation & Pressure Transmitters | TEC',
    'Source pressure transmitters, industrial sensors and controllers through TEC in Valsad. See which range, output and connection details to send for a quote.',
    'Industrial instrumentation',
    'automation',
  ),
  cables: page(
    'Armoured Power & Instrumentation Cables in Valsad | TEC',
    'Request armoured power cable, flexible wiring or screened instrumentation cable. Specify core count, conductor size, drum lengths and required documents.',
    'Armoured and instrumentation cables',
    'cables',
  ),
  earthing: page(
    'Tanker Earthing Systems, Monitors & Clamps | TEC Valsad',
    'Enquire about tanker earthing systems, grounding monitors, bonding cables and replacement clamps. Identify the assembly and connections for a quotation.',
    'Tanker earthing systems',
    'earthing',
  ),
  safety: page(
    'Lockout Tagout (LOTO) Padlocks, Hasps & Tags | TEC Valsad',
    'Prepare a lockout tagout enquiry for safety padlocks, isolation hasps and tags. Include the shackle size, key arrangement, colour and quantity for each item.',
    'Lockout and tagout',
    'safety',
  ),
  piping: page(
    'Electrical Conduit, Fittings & Supports in Valsad | TEC',
    'Source electrical conduit, fittings and supports from Thakkar Engineering Corporation. Send pipe sizes, material, connection details and fitting counts.',
    'Electrical conduit and fittings',
    'piping',
  ),
  electrical: page(
    'Motor Contactors & Control Panel Components | TEC Valsad',
    'Request industrial contactors and control panel components from TEC. Identify the part number, coil voltage, contact arrangement and rating for a replacement.',
    'Motor contactors and panel components',
    'electrical',
  ),
}

export const pages = {
  '/': page(
    'Thakkar Engineering Corporation | Industrial Electrical Supplier in Valsad',
    'TEC supplies industrial electrical equipment, instrumentation, cables, earthing systems and safety products from Valsad, Gujarat. Ask about global sourcing.',
    'Home',
  ),
  '/products': page(
    'Industrial Electrical Products in Valsad, Gujarat | TEC',
    'Browse industrial instruments, cables, control panel equipment, tanker earthing systems, electrical conduit and lockout products from Thakkar Engineering Corporation.',
    'Products',
    'supply',
    'CollectionPage',
  ),
  ...Object.fromEntries(catalogue.map(({ id, path }) => [path, families[id]])),
  '/global-sourcing': page(
    'Global Sourcing for Industrial Spares in India | TEC Valsad',
    'Looking for a specific industrial spare? Ask TEC in Gujarat to check Indian and overseas options against your part number, specifications and delivery target.',
    'Global sourcing',
    'sourcing',
  ),
  '/industries': page(
    'Industrial Equipment Applications & Plant Tour | TEC',
    'Explore how pressure transmitters, lockout padlocks, tanker earthing clamps and motor contactors feature in four illustrated industrial applications.',
    'Industrial applications',
    'plant',
  ),
  '/about': page(
    'Thakkar Engineering Corporation, Valsad | About & Contact',
    'Contact Thakkar Engineering Corporation at DN Shopping Center in Valsad, Gujarat. Email ' +
      salesEmail +
      ' for electrical supplies and sourcing enquiries.',
    'About TEC',
    'supply',
    'AboutPage',
  ),
  '/resources': page(
    'Industrial Parts List Template for Quotations | TEC',
    'Build and download a parts list for an industrial quotation. Choose the fields for your product family and use them in an email enquiry to TEC.',
    'Parts list template',
    'sourcing',
  ),
  '/compliance': page(
    'Cable Datasheets, Test Reports & Batch Records | TEC',
    'Compare a sample cable drum tag with product documents. See how the drum number, test reference and cable length relate to an enquiry.',
    'Product documents',
    'cables',
  ),
  '/quote': page(
    'Request an Industrial Supply Quote | TEC Valsad',
    'Send part numbers, quantities, specifications and a delivery location to Thakkar Engineering Corporation. Review your request in your email app before sending.',
    'Request a quote',
    'supply',
    'ContactPage',
  ),
  '/privacy': page(
    'Privacy | Thakkar Engineering Corporation',
    'How TEC’s enquiry form prepares an email draft and how your contact details, attachments and map links are handled.',
    'Privacy',
  ),
  '/terms': page(
    'Terms | Thakkar Engineering Corporation',
    'Read how TEC handles product information, illustrative examples, delivery targets and quote requests on this website.',
    'Terms',
  ),
}
export const primaryImages = {
  '/': '/media/catalogue/cables-1536.webp',
  '/about': '/media/catalogue/case-1120.webp',
  '/global-sourcing': '/media/catalogue/case-1120.webp',
  '/industries': '/media/plant/ivory-preview.webp',
  ...Object.fromEntries(
    catalogue.map(({ id, path }) => [
      path,
      '/media/catalogue/' + id + (id === 'cables' ? '-1536.webp' : '-1120.webp'),
    ]),
  ),
}

const missing = page(
  'Page not found | TEC',
  'Find industrial products or contact Thakkar Engineering Corporation.',
  'Page not found',
)
const siteId = origin + '/#website'
const companyId = origin + '/#business'

function graph(path, data, url, photo) {
  const business = {
    '@type': 'LocalBusiness',
    '@id': companyId,
    name: businessName,
    alternateName: 'TEC',
    url: origin + '/',
    email: salesEmail,
    logo: absolute('/tec.svg'),
    image: absolute('/media/catalogue/case-1120.webp'),
    sameAs: [mapUrl],
    hasMap: mapUrl,
    address: { '@type': 'PostalAddress', ...postalAddress },
    description: pages['/'].description,
  }
  const site = {
    '@type': 'WebSite',
    '@id': siteId,
    name: businessName,
    alternateName: 'TEC',
    url: origin + '/',
    publisher: { '@id': companyId },
    inLanguage: 'en-IN',
  }
  const current = {
    '@type': data.type,
    '@id': url + '#page',
    url,
    name: data.title,
    description: data.description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': siteId },
    publisher: { '@id': companyId },
    image: photo,
  }
  if (primaryImages[path])
    current.primaryImageOfPage = { '@type': 'ImageObject', contentUrl: absolute(primaryImages[path]) }
  const nodes = [business, site, current]
  if (path !== '/') {
    const trail = path.startsWith('/products/') ? ['/', '/products', path] : ['/', path]
    current.breadcrumb = { '@id': url + '#breadcrumbs' }
    nodes.push({
      '@type': 'BreadcrumbList',
      ...current.breadcrumb,
      itemListElement: trail.map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: pages[p].label,
        item: absolute(p),
      })),
    })
  }
  if (path === '/products') {
    current.mainEntity = {
      '@type': 'ItemList',
      itemListElement: catalogue.map(({ name, path }, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        url: absolute(path),
      })),
    }
  } else if (path === '/global-sourcing') {
    current.mainEntity = {
      '@type': 'Service',
      name: 'Global sourcing for industrial spares',
      provider: { '@id': companyId },
      url,
      description: data.description,
    }
  } else if (path === '/about' || path === '/quote') current.mainEntity = { '@id': companyId }
  return { '@context': 'https://schema.org', '@graph': nodes }
}

// The static build and client-side navigations use exactly the same head.
export function metadata(pathname, privateView = false) {
  const path = pathname.replace(/\/+$/, '') || '/'
  const data = Object.hasOwn(pages, path) ? pages[path] : missing
  const names = { description: data.description }
  if (privateView || data === missing)
    return { title: data.title, names: { ...names, robots: 'noindex, nofollow' }, properties: {} }
  const url = absolute(path)
  const photo = absolute('/media/share/' + data.image + '.jpg')
  const alt =
    data.label === 'Home' ? businessName + ' industrial supplies' : data.label + ' · ' + businessName
  return {
    title: data.title,
    url,
    names: {
      ...names,
      robots: 'index, follow, max-image-preview:large',
      'twitter:card': 'summary_large_image',
      'twitter:title': data.title,
      'twitter:description': data.description,
      'twitter:image': photo,
      'twitter:image:alt': alt,
    },
    properties: {
      'og:type': 'website',
      'og:site_name': businessName,
      'og:locale': 'en_IN',
      'og:title': data.title,
      'og:description': data.description,
      'og:url': url,
      'og:image': photo,
      'og:image:width': '1200',
      'og:image:height': '630',
      'og:image:alt': alt,
    },
    json: graph(path, data, url, photo),
  }
}
