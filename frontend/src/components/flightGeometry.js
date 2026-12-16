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
  // Tilt the camera so that both endpoints sit at y=158 on the 660 x 280 stage.
  const k = (385 - 158) / focal
  const elevation = Math.asin((k * distance) / (Math.cos(angle / 2) * Math.hypot(1, k))) - Math.atan(k)
  const front = add(scale(mid, Math.cos(elevation)), scale(north, -Math.sin(elevation)))
  return { name, country, flag, start, angle, pole, east, front, height: Math.min(0.155, angle * 0.54) }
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

const networkFront = point(74, 10)
const networkEast = point(164, 0)
export function cameraAt(position, yaw = 0, pitch = 0, zoom = 0) {
  const a = examples[wrap(Math.floor(position))],
    b = examples[wrap(Math.floor(position) + 1)]
  const t = position - Math.floor(position)
  const axis = mix(mix(a.east, b.east, t), networkEast, zoom)
  const center = normal(mix(mix(a.front, b.front, t), networkFront, zoom))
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
  const close = (width / 660) * (width <= 490 ? 1.13 : 1)
  const wide = Math.min(0.37 * width, 0.38 * height)
  const r = radius * close * (1 - zoom) + wide * zoom
  const eye = distance + 2.8 * zoom
  const cy = 385 * close * (1 - zoom) + height * 0.52 * zoom
  return { width, height, cy, eye, r, focus: r * Math.sqrt(eye * eye - 1) }
}

// Fixed sky coordinates, measured in Earth radii from the viewer. As with
// the aircraft, the distances are compressed for the size of this card.
const sunPosition = [-4.3, 7, -9.5]
export function solarFrame(view) {
  // The star field and the Sun keep a fixed lens. Only Earth uses the
  // flight camera's zoom and shifting optical centre.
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

// A pin's point is fixed to the surface. Its head tilts away from the
// centre of the globe, with a slight three-quarter view of the bevel.
export function pinBasis(camera, world) {
  const right = camera.slice(0, 3),
    up = camera.slice(3, 6),
    toward = camera.slice(6)
  const side = dot(world, right)
  const top = normal(add(up, scale(right, side * 0.154)))
  const edge = normal(add(cross(top, toward), scale(toward, side * 0.26 + 0.045)))
  return [...edge, ...top, ...cross(edge, top)]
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
    (-0.135 * (dot(route.east, forward) > 0 ? 1 : -1) + 0.13 * Math.sin(2 * Math.PI * t)) *
    Math.sin(Math.PI * t)
  const top = add(scale(up, Math.cos(bank)), scale(wing, Math.sin(bank)))
  return {
    position: scale(radial, r),
    forward,
    up,
    wing,
    basis: [...forward, ...top, ...cross(forward, top)],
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
    gold = [1, 0.6, 0.095],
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
  loft(
    [
      [-0.525, 0.042, 0, 0, 0],
      [-0.492, 0.042, 0, 0.018, 0.017],
      [-0.405, 0.026, 0, 0.038, 0.036],
      [-0.285, 0.01, 0, 0.063, 0.063],
      [-0.19, 0, 0, 0.069, 0.069],
      [0.29, 0, 0, 0.071, 0.071],
      [0.363, -0.001, 0, 0.069, 0.068],
      [0.404, -0.005, 0, 0.062, 0.063],
      [0.443, -0.012, 0, 0.049, 0.052],
      [0.48, -0.018, 0, 0.033, 0.037],
      [0.503, -0.021, 0, 0.016, 0.019],
      [0.51, -0.021, 0, 0, 0],
    ],
    // A negative channel tags the body for its curved livery and glazing.
    [-1, 0, 0],
    0,
    40,
  )
  for (const sign of [-1, 1]) {
    const side = (rows) => rows.map(([z, ...rest]) => [z * sign, ...rest]).sort((a, b) => a[0] - b[0])
    // Swept wing with dihedral, an inset flap line and upswept tips.
    loft(
      side([
        [0.035, 0.016, -0.013, 0.158, 0.025],
        [0.16, -0.018, -0.003, 0.133, 0.019],
        [0.362, -0.138, 0.027, 0.079, 0.012],
        [0.47, -0.205, 0.046, 0.047, 0.007],
        [0.49, -0.223, 0.053, 0.037, 0.005],
      ]),
      [0, -1, 0],
      2,
      28,
    )
    loft(
      side([
        [0.451, -0.195, 0.042, 0.053, 0.009],
        [0.49, -0.222, 0.052, 0.037, 0.007],
        [0.498, -0.236, 0.067, 0.03, 0.006],
        [0.508, -0.268, 0.122, 0.016, 0.005],
        [0.51, -0.273, 0.125, 0, 0],
      ]),
      gold,
      2,
    )
    loft(
      side([
        [0.018, -0.385, 0.04, 0.068, 0.012],
        [0.158, -0.453, 0.052, 0.039, 0.007],
        [0.194, -0.483, 0.058, 0.024, 0.005],
        [0.2, -0.488, 0.057, 0, 0],
      ]),
      ivory,
      2,
    )
    // Pylons, tapered nacelles, silver intake lips and inset dark fans.
    const z = sign * 0.212
    oval(0.021, -0.033, z, 0.093, 0.042, 0.014, silver)
    loft(
      [
        [-0.074, -0.064, z, 0.024, 0.024],
        [-0.028, -0.064, z, 0.037, 0.037],
        [0.02, -0.064, z, 0.044, 0.044],
      ],
      navy,
    )
    loft(
      [
        [-0.025, -0.064, z, 0.04, 0.04],
        [0.034, -0.064, z, 0.057, 0.057],
        [0.113, -0.064, z, 0.06, 0.06],
        [0.15, -0.064, z, 0.056, 0.056],
      ],
      gold,
    )
    loft(
      [
        [0.14, -0.064, z, 0.058, 0.058],
        [0.158, -0.064, z, 0.055, 0.055],
        [0.163, -0.064, z, 0.047, 0.047],
        [0.149, -0.064, z, 0.042, 0.042],
      ],
      silver,
    )
    oval(0.143, -0.064, z, 0.009, 0.046, 0.046, carbon)
    oval(0.148, -0.064, z, 0.012, 0.012, 0.012, silver)
    oval(-0.074, -0.064, z, 0.01, 0.022, 0.022, carbon)
  }
  loft(
    [
      [0.026, -0.372, 0, 0.118, 0.018],
      [0.078, -0.409, 0, 0.077, 0.015],
      [0.205, -0.485, 0, 0.041, 0.009],
      [0.219, -0.497, 0, 0.028, 0.005],
      [0.22, -0.497, 0, 0, 0],
    ],
    [0, 0, -1],
    1,
  )
  return { vertices, indices }
}

// A single convex drop, scaled from its point of contact. Continue the
// flag over the rounded shoulder by unrolling the texture around the edge.
export function pinMesh() {
  const vertices = [],
    indices = []
  function drop(angle, r) {
    const y = Math.cos(angle)
    return [0.37 * r * Math.sin(angle), 0.63 + 0.37 * r * (y - 0.7 * Math.max(0, -y) ** 5 * r * r)]
  }
  // Depth, profile radius, forward normal and texture radius.
  const rings = [
    [-0.17, 0, -1, 0],
    [-0.15, 0.78, -0.9, 0.81],
    [-0.105, 0.94, -0.58, 0.97],
    [-0.045, 0.995, -0.21, 1],
    [0.038, 1, 0.09, 1],
    [0.101, 0.96, 0.6, 0.94],
    [0.145, 0.86, 0.84, 0.81],
    [0.177, 0.7, 0.963, 0.65],
    [0.2, 0.46, 0.99, 0.42],
    [0.212, 0, 1, 0],
  ]
  surface(vertices, indices, rings.length - 1, 64, (i, a) => {
    const [z, r, k, t] = rings[i]
    const [x, y] = drop(a, r)
    const [u, v] = drop(a + 0.001, r || 1),
      [a0, b0] = drop(a, r || 1)
    const edge = scale(normal([b0 - v, u - a0]), Math.sqrt(1 - k * k))
    const [s, h] = drop(a, t)
    return [
      [x, y, z],
      [...edge, k],
      [0.5 + s / 0.74, 0.5 + (0.63 - h) / 0.74, 0],
    ]
  })
  return { vertices, indices }
}
