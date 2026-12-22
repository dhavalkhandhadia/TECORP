// Earth-centred coordinates. Radii and heights are relative to the unit globe.
// The exaggerated altitude and aircraft size keep the flight readable at phone scale.
const rad = Math.PI / 180
export const distance = 4.6
export const radius = 352
export const focal = radius * Math.sqrt(distance ** 2 - 1)
const point = (lon, lat) => [
  Math.cos(lat * rad) * Math.cos(lon * rad),
  Math.cos(lat * rad) * Math.sin(lon * rad),
  Math.sin(lat * rad),
]
const scale = (a, s) => a.map((x) => x * s)
const add = (a, b) => a.map((x, i) => x + b[i])
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)
const normal = (v) => scale(v, 1 / Math.hypot(...v))
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x]
const mix = (a, b, t) => add(scale(a, 1 - t), scale(b, t))
export const destination = point(72.93, 20.61)

function route(name, country, flag, lon, lat) {
  const start = point(lon, lat)
  const angle = Math.acos(dot(start, destination))
  const pole = normal(cross(start, destination))
  const east = normal(scale(add(destination, scale(start, -1)), lon < 72.93 ? 1 : -1))
  const mid = normal(add(start, destination))
  const north = cross(mid, east)
  // Blend the flight bearing with true north. This keeps India in view
  // and the flight clear of the rim, even on the Perth route.
  const k = (385 - 181) / focal
  const elevation = Math.asin((k * distance) / (Math.cos(angle / 2) * Math.hypot(1, k))) - Math.atan(k)
  const front = add(scale(mid, Math.cos(elevation)), scale(north, -Math.sin(elevation)))
  const compass = point((lon + 72.93) / 2 + 90, 0)
  const pivot = point((lon + 72.93) / 2, (lat + 20.61) / 2 - 24)
  const tilt = 0.39
  return {
    name,
    country,
    flag,
    start,
    angle,
    pole,
    east: mix(east, compass, tilt),
    front: mix(front, pivot, tilt),
    height: Math.min(0.193, angle * 0.568),
  }
}

export const examples = [
  route('Frankfurt', 'Germany', 'de', 8.68, 50.11),
  route('Singapore', 'Singapore', 'sg', 103.82, 1.35),
  route('Osaka', 'Japan', 'jp', 135.5, 34.69),
  route('Dubai', 'UAE', 'ae', 55.27, 25.2),
  route('Perth', 'Australia', 'au', 115.86, -31.95),
  route('Johannesburg', 'South Africa', 'za', 28.05, -26.2),
]
export const wrap = (i) => ((i % examples.length) + examples.length) % examples.length

// Interpolate the two relevant views directly. Jumping across the selector
// never reveals an unwanted route and a drag can interrupt any turn.
export function blendHeading(a, b, t) {
  return { east: mix(a.east, b.east, t), front: mix(a.front, b.front, t) }
}

const networkFront = point(74, 10)
const networkEast = point(164, 0)
export function cameraAt(position, yaw = 0, pitch = 0, zoom = 0) {
  const heading = typeof position === 'number' ? examples[wrap(position)] : position
  const axis = mix(heading.east, networkEast, zoom)
  const center = normal(mix(heading.front, networkFront, zoom))
  const north = normal(cross(center, axis))
  const front = normal(add(add(center, scale(axis, yaw)), scale(north, pitch)))
  const right = normal(cross(north, front))
  const up = cross(front, right)
  // GLSL columns transform from camera space to Earth space.
  return [...right, ...up, ...front]
}

// The close-up fills the illustration area. Pull back to fit the full globe
// inside the same card, keeping its apparent diameter independent of pixel density.
export function projection(width, height, zoom) {
  const close = Math.min(width * 0.43, width * 0.235 + 94, height * 0.66) / radius
  const wide = Math.min(0.37 * width, 0.38 * height)
  const r = radius * close * (1 - zoom) + wide * zoom
  const eye = distance + 2.8 * zoom
  const cy = 402 * close * (1 - zoom) + height * 0.52 * zoom
  return { width, height, cy, eye, r, focus: r * Math.sqrt(eye * eye - 1) }
}

// Fixed sky coordinates, measured in Earth radii from the viewer. As with
// the aircraft, the distances are compressed for the size of this card.
const sunPosition = [-4.3, 7, -9.5]
export function solarFrame(view) {
  // The light stays fixed while the new tabletop globe turns and zooms.
  // The previous scene drew the disc directly. Here it lights the aircraft.
  const span = view.width * (view.width <= 490 ? 1.13 : 1)
  const axisY = 0.6 * span
  const skyFocus = 0.64 * span
  const factor = skyFocus / -sunPosition[2]
  const skySun = [view.width / 2 + sunPosition[0] * factor, axisY - sunPosition[1] * factor, 0.137 * factor]
  // Transform the fixed source into the globe's view-aligned frame.
  const earthY = ((axisY - view.cy) * view.eye) / skyFocus
  const sunFromEarth = add(sunPosition, [0, -earthY, view.eye])
  return { skySun, sunFromEarth }
}

export function project(camera, world, view = projection(660, 280, 0)) {
  const [x, y, z] = [0, 3, 6].map((i) => dot(camera.slice(i, i + 3), world))
  return {
    x: view.width / 2 + (view.focus * x) / (view.eye - z),
    y: view.cy - (view.focus * y) / (view.eye - z),
    visible: z > 1 / view.eye,
  }
}

// Spherical interpolation keeps the ground track on a great circle. The
// parabolic height and its derivative drive both the tube and the aircraft.
export function poseAt(route, t) {
  const { start, pole, angle, height } = route
  const radial = add(scale(start, Math.cos(angle * t)), scale(cross(pole, start), Math.sin(angle * t)))
  const r = 1 + 4 * height * t * (1 - t)
  const tangent = add(scale(cross(pole, radial), r * angle), scale(radial, 4 * height * (1 - 2 * t)))
  const forward = normal(tangent)
  const wing = normal(cross(forward, radial))
  const up = cross(wing, forward)
  // Bank toward the visible wing and level out before touchdown.
  const bank =
    (0.145 * (dot(route.east, forward) > 0 ? 1 : -1) + 0.17 * Math.sin(2 * Math.PI * t)) *
    Math.sin(Math.PI * t)
  const top = add(scale(up, Math.cos(bank)), scale(wing, Math.sin(bank)))
  // Show the inboard intake as the plane banks, then square up for landing.
  const yaw = (dot(route.east, forward) > 0 ? 1 : -1) * 0.295 * Math.sin(Math.PI * t)
  const nose = add(scale(forward, Math.cos(yaw)), scale(cross(forward, top), Math.sin(yaw)))
  return {
    position: scale(radial, r + 0.006),
    forward,
    up,
    wing,
    basis: [...nose, ...top, ...cross(nose, top)],
  }
}

function surface(vertices, indices, rows, columns, sample) {
  const start = vertices.length / 9
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j <= columns; j++) {
      const [p, n, c] = sample(i, (j * 2 * Math.PI) / columns)
      vertices.push(...p, ...n, ...c)
      if (i && j) {
        const a = start + i * (columns + 1) + j,
          b = a - columns - 1
        indices.push(b - 1, b, a, b - 1, a, a - 1)
      }
    }
  }
}

export function pathMesh(route) {
  const vertices = [],
    indices = []
  const segments = 112
  const poses = Array.from({ length: segments + 1 }, (_, i) => poseAt(route, i / segments))
  surface(vertices, indices, segments, 10, (i, a) => {
    const { position, up, wing } = poses[i]
    const n = add(scale(up, Math.cos(a)), scale(wing, Math.sin(a)))
    // In the close-up, shorter routes have extra clearance for the jet.
    // Ease back to the original, lower great-circle arc in satellite view.
    const t = i / segments
    const extra = route.height - Math.min(0.155, route.angle * 0.35)
    return [position, n, [t, 4 * t * (1 - t) * extra, 0]]
  })
  return { vertices, indices }
}

// A small original jet, lofted from rounded sections. Local +X is the nose,
// +Y the top of the fuselage, and +Z the starboard wing.
export function aircraftMesh() {
  const vertices = [],
    indices = []
  const ivory = [0.95, 0.966, 1],
    gold = [1, 0.62, 0.07],
    navy = [0.075, 0.13, 0.22],
    carbon = [0.024, 0.037, 0.059],
    silver = [0.73, 0.81, 0.9]
  function loft(rows, color, axis = 0, segments = 18) {
    surface(vertices, indices, rows.length - 1, segments, (i, a) => {
      const [length, u, v, w, h] = rows[i]
      const before = rows[Math.max(0, i - 1)],
        after = rows[Math.min(rows.length - 1, i + 1)]
      const c = Math.cos(a),
        s = Math.sin(a)
      const du = c / Math.max(w, 0.001),
        dv = s / Math.max(h, 0.001)
      const slope =
        -(
          du * (after[1] - before[1] + (after[3] - before[3]) * c) +
          dv * (after[2] - before[2] + (after[4] - before[4]) * s)
        ) /
        (after[0] - before[0])
      const reorder = (a, b, c) => (axis === 0 ? [a, b, c] : axis === 1 ? [b, a, c] : [b, c, a])
      return [reorder(length, u + c * w, v + s * h), normal(reorder(slope, du, dv)), color]
    })
  }
  function oval(x, y, z, dx, dy, dz, color) {
    loft(
      Array.from({ length: 11 }, (_, i) => {
        const angle = (i / 10 - 0.5) * Math.PI
        return [x + dx * Math.sin(angle), y, z, dy * Math.cos(angle), dz * Math.cos(angle)]
      }),
      color,
      0,
      14,
    )
  }
  // The fuselage has a short upswept tail and a rounded two-radius nose.
  // Negative pigment channels select curved paintwork in the fragment shader.
  loft(
    [
      [-0.532, 0.054, 0, 0, 0],
      [-0.53, 0.054, 0, 0.012, 0.012],
      [-0.505, 0.052, 0, 0.032, 0.028],
      [-0.457, 0.045, 0, 0.042, 0.041],
      [-0.39, 0.033, 0, 0.059, 0.064],
      [-0.314, 0.02, 0, 0.081, 0.09],
      [-0.24, 0.007, 0, 0.103, 0.111],
      [-0.16, 0.002, 0, 0.116, 0.12],
      [-0.08, 0, 0, 0.12, 0.124],
      [0.16, 0, 0, 0.12, 0.124],
      [0.278, 0, 0, 0.119, 0.123],
      [0.333, -0.001, 0, 0.115, 0.119],
      [0.368, -0.005, 0, 0.111, 0.114],
      [0.4, -0.011, 0, 0.106, 0.107],
      [0.43, -0.02, 0, 0.099, 0.096],
      [0.454, -0.025, 0, 0.089, 0.085],
      [0.483, -0.028, 0, 0.074, 0.069],
      [0.502, -0.029, 0, 0.057, 0.053],
      [0.516, -0.029, 0, 0.038, 0.036],
      [0.524, -0.029, 0, 0.02, 0.02],
      [0.527, -0.029, 0, 0, 0],
    ],
    [-1, 0, 0],
    0,
    48,
  )
  for (const sign of [-1, 1]) {
    const side = (rows) => rows.map(([z, ...rest]) => [z * sign, ...rest]).sort((a, b) => a[0] - b[0])
    // Thick airfoil roots, a gentle dihedral, and rounded winglets.
    loft(
      side([
        [0.052, 0.006, -0.017, 0.172, 0.034],
        [0.127, 0.007, -0.016, 0.164, 0.032],
        [0.22, -0.041, 0.001, 0.14, 0.025],
        [0.36, -0.135, 0.025, 0.103, 0.02],
        [0.422, -0.173, 0.037, 0.079, 0.016],
        [0.463, -0.202, 0.044, 0.061, 0.014],
        [0.474, -0.212, 0.05, 0.057, 0.014],
        [0.484, -0.224, 0.059, 0.05, 0.013],
        [0.49, -0.229, 0.065, 0.037, 0.013],
        [0.494, -0.232, 0.068, 0.016, 0.007],
        [0.496, -0.232, 0.069, 0, 0],
      ]),
      [0, -1, 0],
      2,
      28,
    )
    loft(
      side([
        [0.433, -0.197, 0.044, 0.053, 0.014],
        [0.458, -0.213, 0.05, 0.061, 0.014],
        [0.475, -0.222, 0.055, 0.055, 0.014],
        [0.489, -0.234, 0.07, 0.049, 0.018],
        [0.501, -0.246, 0.093, 0.043, 0.027],
        [0.509, -0.258, 0.12, 0.033, 0.023],
        [0.513, -0.263, 0.136, 0.024, 0.014],
        [0.516, -0.263, 0.142, 0, 0],
      ]),
      gold,
      2,
    )
    loft(
      side([
        [0.01, -0.405, 0.045, 0.088, 0.02],
        [0.08, -0.435, 0.054, 0.073, 0.018],
        [0.171, -0.482, 0.071, 0.046, 0.013],
        [0.197, -0.491, 0.077, 0.029, 0.012],
        [0.208, -0.496, 0.08, 0, 0],
      ]),
      ivory,
      2,
    )
    // The engine intake is a curved lip around a recessed turbine.
    const z = sign * 0.245
    oval(0.028, -0.039, z, 0.128, 0.06, 0.026, silver)
    loft(
      [
        [-0.071, -0.078, z, 0.022, 0.022],
        [-0.068, -0.078, z, 0.038, 0.038],
        [-0.049, -0.078, z, 0.043, 0.043],
        [0.008, -0.078, z, 0.052, 0.052],
      ],
      navy,
    )
    loft(
      [
        [-0.046, -0.078, z, 0.049, 0.049],
        [-0.032, -0.078, z, 0.061, 0.061],
        [0.012, -0.078, z, 0.073, 0.073],
        [0.066, -0.078, z, 0.081, 0.081],
        [0.138, -0.078, z, 0.08, 0.08],
        [0.161, -0.078, z, 0.077, 0.077],
        [0.177, -0.078, z, 0.072, 0.072],
      ],
      gold,
      0,
      28,
    )
    loft(
      [
        [0.169, -0.078, z, 0.076, 0.076],
        [0.179, -0.078, z, 0.074, 0.074],
        [0.186, -0.078, z, 0.068, 0.068],
        [0.1865, -0.078, z, 0.059, 0.059],
        [0.18, -0.078, z, 0.056, 0.056],
        [0.166, -0.078, z, 0.055, 0.055],
      ],
      silver,
      0,
      28,
    )
    oval(0.157, -0.078, z, 0.018, 0.057, 0.057, carbon)
    oval(0.174, -0.078, z, 0.012, 0.014, 0.014, silver)
    oval(-0.07, -0.078, z, 0.006, 0.034, 0.034, carbon)
  }
  loft(
    [
      [0.04, -0.368, 0, 0.138, 0.032],
      [0.11, -0.391, 0, 0.119, 0.025],
      [0.218, -0.446, 0, 0.071, 0.017],
      [0.253, -0.463, 0, 0.057, 0.014],
      [0.271, -0.47, 0, 0.043, 0.012],
      [0.279, -0.472, 0, 0.03, 0.01],
      [0.282, -0.474, 0, 0, 0],
    ],
    [0, 0, -1],
    1,
    26,
  )
  return { vertices, indices }
}
