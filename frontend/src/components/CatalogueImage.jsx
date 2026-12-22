import MediaImage from './MediaImage'

const cableSizes = [640, 1000, 1536]
const partSizes = [480, 800, 1120]

// Use the same URL in the hero, catalogue and detail sheet, so a decoded
// picture can travel between views without starting a second download.
export default function CatalogueImage({ group, sizes, miniature, ...props }) {
  const cable = group.id === 'cables'
  const base = '/media/catalogue/' + group.id + '-'
  const widths = cable ? cableSizes : partSizes
  const url = (width) => base + width + '.webp'
  const srcSet = miniature ? undefined : widths.map((w) => url(w) + ' ' + w + 'w').join(', ')
  const thumb = cable ? 160 : 136

  return (
    <MediaImage
      alt=""
      draggable="false"
      width={cable ? 1536 : 1120}
      height={cable ? 1024 : 1120}
      sizes={miniature ? undefined : sizes}
      srcSet={srcSet}
      src={url(miniature ? thumb : widths[1])}
      fallbackSrc={url(miniature ? thumb : widths[0])}
      {...props}
    />
  )
}
