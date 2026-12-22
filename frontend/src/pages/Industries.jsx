import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import MediaImage from '../components/MediaImage'
import Icon from '../components/SourcingIcon'
import PlantTour, { PlantCube } from '../components/PlantTour'
import { catalogue } from '../config/products'
import { original } from '../review/variant'
import PlantRoom from '../plant/PlantRoom'
import Badge from '../plant/Badge'
import { imagePath, positions } from '../plant/simulation'
import './industries.css'

const Tour = original ? PlantTour : PlantRoom

const areas = [
  {
    name: 'Process plants',
    part: 'Pressure transmitter',
    use: 'Converts pipe pressure into a signal for the control system.',
    x: 25,
    y: 30,
    id: 'automation',
    link: 'Browse instruments',
    text: 'For a pressure transmitter, share the measuring range, output signal and connection. A nameplate photo helps identify an existing model.',
  },
  {
    name: 'Manufacturing',
    part: 'Lockout padlock',
    use: 'Keeps the isolator locked during maintenance.',
    x: 70,
    y: 32,
    id: 'safety',
    link: 'Browse lockout equipment',
    text: 'For a lockout set, list the padlocks, hasps and tags you need. Include the shackle size and key arrangement.',
  },
  {
    name: 'Tanker loading',
    part: 'Earthing clamp',
    use: 'Connects the tanker to a monitored earthing point.',
    x: 24,
    y: 62,
    id: 'earthing',
    link: 'Browse earthing systems',
    text: 'For a tanker earthing enquiry, specify the monitor model, clamp type and cable length. Mention which components you need to replace.',
  },
  {
    name: 'Pump rooms',
    part: 'Motor contactor',
    use: 'Switches power to the pump motor from inside the panel.',
    x: 72,
    y: 67,
    id: 'electrical',
    link: 'Browse electrical equipment',
    text: 'For a panel component, share the make, part number and electrical rating. Include the control voltage if you need a contactor.',
  },
]

export default function Industries() {
  const [current, setCurrent] = useState(0)
  const [highlighted, highlight] = useState(-1)
  const { hash, state } = useLocation()
  const navigate = useNavigate()
  const film = !original && hash === '#plant-demo'
  const address = /^#plant(?:-([1-4])(-close)?)?$/.exec(hash)
  const screen = film
    ? (state?.demoFrom ?? 0)
    : address
      ? Number(address[1] || 0) + (address[2] ? areas.length : 0)
      : -1
  function watch(event) {
    const direct = screen < 0
    if (direct) trigger.current = event.currentTarget
    navigate('/industries#plant-demo', {
      replace: !direct,
      state: direct ? { demoFrom: 0, plantDepth: 1, fromPlant: false } : { ...state, demoFrom: screen },
    })
  }
  function point(i) {
    return {
      'data-lit': highlighted === i || undefined,
      onFocus: () => highlight(i),
      onBlur: () => highlight(-1),
      onMouseEnter: () => highlight(i),
      onMouseLeave: () => highlight(-1),
    }
  }
  const depth = state?.plantDepth || 0
  // Keep one history entry for the whole plant and one for the active
  // station. Changing stations never builds up a long Back stack.
  function show(next) {
    if (next === screen && !film) return
    // Review frames share the top window's history. Their own controls must
    // never send the other half of the comparison Back.
    const embedded = window.self !== window.top
    const fromPlant = state?.fromPlant ?? depth === 2
    if (next < 0) {
      if (!embedded && depth && !(depth === 1 && fromPlant)) navigate(-depth)
      else navigate('/industries', { replace: true })
      return
    }
    if (!embedded && next === 0 && screen > 0 && fromPlant) {
      navigate(-1)
      return
    }
    const index = (next - 1) % areas.length
    const replace = embedded || screen > 0 || film
    const anchor = next ? '#plant-' + (index + 1) + (next > areas.length ? '-close' : '') : '#plant'
    navigate(anchor, {
      replace,
      state: {
        plantDepth: embedded ? 0 : depth + (replace ? 0 : 1),
        fromPlant: next > 0 && ((screen === 0 && !film) || fromPlant),
      },
    })
  }
  const illustration = useRef(null)
  const opener = useRef(null)
  const trigger = useRef(null)
  function open(e, next) {
    trigger.current = e.currentTarget
    highlight(-1)
    show(next)
  }
  return (
    <main className="wrap industries-page">
      <div className="intro">
        <h1>Inside a plant</h1>
        <p>Choose a station to see how each part works.</p>
      </div>
      <section className="applications" aria-label="Example industrial applications">
        <div className="plant-model" data-warm={!original || undefined}>
          <div
            className="plant"
            ref={illustration}
            role="group"
            aria-label="Select an area on the sample plant"
          >
            <MediaImage
              src={original ? '/media/site-model.webp' : imagePath('preview')}
              fallbackSrc={original ? '/media/site-model-small.webp' : imagePath('overview')}
              srcSet={
                original ? '/media/site-model-small.webp 640w, /media/site-model.webp 1200w' : undefined
              }
              sizes="(max-width: 800px) 92vw, (max-width: 1250px) 50vw, 616px"
              alt="An illustrated plant with storage tanks, a workshop, a tanker and a pump"
              width="1200"
              height="800"
              fetchPriority="high"
              draggable="false"
            />
            {!original && <Badge photo="overview" />}
            {areas.map(({ name, x, y, id }, i) => (
              <button
                type="button"
                key={id}
                aria-label={i + 1 + '. ' + name}
                {...(original ? {} : point(i))}
                aria-pressed={original ? current === i : undefined}
                aria-haspopup={original ? undefined : 'dialog'}
                aria-controls={original ? 'area-' + id : undefined}
                onClick={(e) => (original ? setCurrent(i) : open(e, i + 1))}
                style={{
                  left: (original ? x : positions[i][0]) + '%',
                  top: (original ? y : positions[i][1]) + '%',
                }}
              >
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
          <div className="plant-actions">
            <button
              ref={opener}
              type="button"
              className={original ? 'enter-plant' : 'site-button'}
              onClick={(e) => open(e, 0)}
              aria-haspopup="dialog"
            >
              {original ? (
                <>
                  <PlantCube /> Explore in 3D
                </>
              ) : (
                <>
                  Explore the plant <Icon name="focus" size={18} />
                </>
              )}
            </button>
            {!original && (
              <button className="text-link" type="button" onClick={watch} aria-haspopup="dialog">
                <Icon name="play" size={17} />
                Play demo
              </button>
            )}
          </div>
        </div>
        {original ? (
          <div className="application-list" role="group" aria-label="Parts by work area">
            {areas.map(({ name, id, text, link }, i) => (
              <section key={id}>
                <h2>
                  <button
                    type="button"
                    onClick={() => setCurrent(current === i ? -1 : i)}
                    aria-expanded={current === i}
                    aria-controls={'area-' + id}
                  >
                    <span aria-hidden="true">0{i + 1}</span>
                    {name}
                    <Icon name="plus" size={23} />
                  </button>
                </h2>
                <div id={'area-' + id} className="application-detail" inert={current !== i}>
                  <div>
                    <p>{text}</p>
                    <Link className="text-link" to={catalogue.find(group=>group.id===id).path}>
                      {link} <Icon name="open" size={16} />
                    </Link>
                  </div>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <nav className="station-list" aria-label="Parts by work area">
            {areas.map(({ id, name, part }, i) => (
              <button
                key={id}
                type="button"
                onClick={(e) => open(e, i + 1)}
                aria-haspopup="dialog"
                {...point(i)}
              >
                <span aria-hidden="true">{i + 1}</span>
                <span>
                  {name}
                  <small>{part}</small>
                </span>
                <Icon name="chevron" size={19} />
              </button>
            ))}
          </nav>
        )}
      </section>
      {screen >= 0 && (
        <Tour
          screen={screen}
          film={film}
          watch={watch}
          show={show}
          areas={areas}
          current={current}
          onSelect={setCurrent}
          origin={illustration}
          opener={original ? opener : trigger}
        />
      )}
    </main>
  )
}
