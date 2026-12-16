import {
  solarFrame,
  pinBasis,
  pinMesh,
  projection,
  destination,
  examples,
  wrap,
  cameraAt,
  project,
  poseAt,
  aircraftMesh,
  pathMesh,
} from './flightGeometry'

// One perspective camera and depth buffer for the globe, track and aircraft.
// The globe is rendered by intersecting camera rays with the unit sphere.
const scene = `
precision highp float;
uniform mat3 camera;
uniform vec3 sunFromEarth;
uniform vec3 center;
uniform vec4 viewport;
uniform vec2 lens;
uniform float zoom;
#define halfScreen viewport.xy
#define offset vec2(0.,viewport.z)
#define eye viewport.w
#define focus lens.x
#define radius lens.y
`
const quad = `#version 300 es
out vec2 uv;
void main(){
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`

const earth = `#version 300 es
${scene}
uniform vec3 skySun;
uniform sampler2D atlas;
uniform sampler2D lights;
uniform sampler2D dayMap;
uniform sampler2D clouds;
uniform float cloudOffset;
uniform mat3 basis;
uniform float size;
uniform float opacity;
in vec2 uv;
out vec4 pixel;
const float pi=3.14159265;
// Fractional hash for repeatable, non-tiled star positions.
vec3 randomCell(vec2 key){
  vec3 v=fract(key.xyx*vec3(.1031,.1030,.0973));
  v+=dot(v,v.yxz+33.33);
  return fract((v.xxy+v.yzz)*v.zyx);
}
float stars(vec2 position, float spacing, float intensity){
  vec2 grid=position/spacing;
  vec3 seed=randomCell(floor(grid));
  vec2 delta=(fract(grid)-(.12+.76*seed.xy))*spacing;
  float d=dot(delta,delta);
  return intensity*pow(seed.z,4.)*(exp(-d*3.)+.055*exp(-d*.35));
}
// Diffuse interstellar dust, fixed to the sky, independent of Earth's spin.
float noise2(vec2 p){
  vec2 i=floor(p);
  vec2 f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(randomCell(i).x,randomCell(i+vec2(1.,0.)).x,f.x),
             mix(randomCell(i+vec2(0.,1.)).x,randomCell(i+1.).x,f.x),f.y);
}
vec3 space(vec2 screen, float angle){
  vec2 q=screen/halfScreen.y;
  vec2 coords=screen+halfScreen;
  vec2 dustUV=vec2(q.x*.7-q.y*.3,q.y+q.x*.44);
  float cloud=noise2(dustUV*2.6)*.54+noise2(dustUV*6.7)*.29+noise2(dustUV*19.)*.17;
  float lane=abs(dustUV.y+.13+(cloud-.5)*.66);
  float band=exp(-lane*4.3)*(.35+.9*cloud);
  vec3 sky=mix(vec3(.012,.019,.043),vec3(.055,.056,.076),smoothstep(.16,1.3,length(q)));
  vec3 tint=mix(vec3(.25,.32,.52),vec3(.54,.35,.19),smoothstep(-.9,1.,-q.x));
  sky+=tint*(band*.31+.048*cloud);
  float faint=stars(coords,11.8,.61)+stars(coords+15.,5.9,.16);
  float bright=stars(coords+7.,26.,1.92);
  sky+=mix(vec3(.72,.83,1.),vec3(1.,.79,.51),cloud)*(faint*(.64+band)+bright);
  // A handful of larger stars with a soft optical halo.
  vec2 cell=coords/76.;
  vec3 star=randomCell(floor(cell)+17.);
  vec2 d=(fract(cell)-.13-.74*star.xy)*76.;
  float ds=dot(d,d);
  vec3 hue=mix(vec3(.6,.78,1.),vec3(1.,.75,.43),star.x);
  sky+=hue*pow(star.z,3.)*(2.2*exp(-ds*1.3)+.23*exp(-ds*.085)+.055*exp(-ds*.013));
  sky+=vec3(.94,.46,.14)*exp(-angle*4.2)*.13;
  return sky;
}
vec2 texCoord(vec3 loc){
  vec2 ll=vec2(atan(loc.y,loc.x),asin(clamp(loc.z,-1.,1.)));
  return vec2(.5)+ll/vec2(2.*pi,-pi);
}
void main(){
  vec2 screen=(uv*2.-1.)*halfScreen+offset;
  vec2 p=screen/radius;
  float r=length(p);
  // Evaluate the solar disc in the same stationary frame as the stars.
  // The foreground sphere can occlude the disc, but never carries it.
  vec2 skyPixel=vec2(uv.x,1.-uv.y)*halfScreen*2.;
  float sunRadii=distance(skyPixel,skySun.xy)/skySun.z;
  float angle=sunRadii*.0173;
  float glow=exp(-angle*7.5);
  float rim=exp(-abs(1.-r)*114.);
  float lit=smoothstep(-1.,.91,dot(p/max(r,.0001),normalize(sunFromEarth.xy)));
  vec3 dawn=vec3(1.,.46,.095)*glow*.72+vec3(1.,.72,.31)*exp(-angle*28.)*1.36;
  vec3 discLight=vec3(1.,.94,.8)*(1.-smoothstep(.87,1.07,sunRadii));
  vec3 scattering=mix(vec3(.15,.47,.98),vec3(1.,.7,.39),smoothstep(.22,.9,glow));
  if(r>1.){
    gl_FragDepth=.99;
    vec3 sky=space(screen-offset,angle);
    sky+=scattering*(.35+.65*lit)*(.72*rim+.19*exp((1.-r)*27.)+.095*exp((1.-r)*4.));
    pixel=vec4(sky+dawn+discLight,1.);
    return;
  }
  vec3 ray=normalize(vec3(screen,-focus));
  float b=-eye*ray.z;
  float disc=max(0.,b*b-eye*eye+1.);
  vec3 globe=vec3(0.,0.,eye)+ray*(b-sqrt(disc));
  gl_FragDepth=.5-.5*globe.z/(eye-globe.z);
  vec3 loc=camera*globe;
  vec2 st=texCoord(loc);
  float land=texture(atlas,st).r;
  vec3 terrain=texture(dayMap,st).rgb;
  // Black Marble's amber signal separates settlements from terrain.
  vec3 night=texture(lights,st).rgb;
  float cities=clamp((night.r-.78*night.b-.033)*1.86,0.,1.);
  vec3 light=normalize(sunFromEarth-globe);
  float altitude=dot(globe,light);
  float day=smoothstep(-.35,.50,altitude);
  vec3 ocean=mix(vec3(.005,.035,.094),vec3(.019,.232,.431),day);
  ocean+=vec3(.022,.105,.117)*smoothstep(.12,.65,terrain.b)*day;
  vec3 ground=terrain*mix(vec3(.125,.20,.34),vec3(.82,.92,1.),day)
              +mix(vec3(.014,.047,.093),vec3(.022,.084,.136),day);
  vec3 color=mix(ocean,ground,land);
  float glint=pow(max(0.,dot(globe,normalize(light-ray))),68.);
  color+=vec3(1.,.86,.65)*glint*(1.-land)*.47;
  // Intersect a slightly higher sphere so clouds shift against the ground
  // at grazing angles. Trace toward the Sun to find the cloud casting
  // a shadow here. At low solar angles the shadow travels farther.
  vec3 shell=globe+ray*(sqrt(disc)-sqrt(disc+.012));
  vec2 drift=vec2(cloudOffset,0.);
  float cover=texture(clouds,texCoord(camera*normalize(shell))+drift).r;
  float toShell=sqrt(altitude*altitude+.012)-altitude;
  vec3 blocker=normalize(globe+light*toShell);
  float shadow=texture(clouds,texCoord(camera*blocker)+drift).r;
  float direct=smoothstep(-.015,.12,altitude);
  color*=1.-.4*shadow*direct;
  color+=vec3(1.,.66,.26)*cities*(1.94-1.91*day);
  // High clouds catch the sunrise before the ground below them.
  float cloudSun=dot(normalize(shell),normalize(sunFromEarth-shell));
  float cloudDay=smoothstep(-.24,.35,cloudSun);
  vec3 vapour=mix(vec3(.16,.21,.30),vec3(.98,.985,1.),cloudDay);
  vapour+=vec3(.23,.096,.014)*exp(-abs(cloudSun+.05)*10.);
  color=mix(color,vapour,cover*(.4+.33*day));
  vec3 haze=mix(vec3(.14,.40,.78),vec3(1.,.62,.28),glow);
  color+=haze*(.15*pow(r,4.)+.39*pow(r,23.)+.41*rim)*(.41+.59*lit);
  color+=vec3(.69,.86,1.)*pow(r,255.)*(.31+.53*lit);
  color+=dawn*(.08+.78*pow(r,24.));
  // Project the light ray into the aircraft frame for a soft, low-cost
  // silhouette. It separates from the jet and diffuses as altitude grows.
  vec3 delta = loc-center;
  if(dot(delta,delta)<.42 && size>.001 && direct>0.) {
    vec3 sun = (camera * light) * basis;
    vec3 q = delta * basis;
    if(sun.y>.025 && q.y<0.) {
      vec2 at = (q.xz - sun.xz*(q.y/sun.y)) / size;
      float span=abs(at.y);
      float body=length(vec2(max(abs(at.x)-.395,0.),at.y))-.075;
      float wing=max(abs(at.x+span*.57-.04)-.132+.19*span,span-.49);
      float tail=max(abs(at.x+.39+.4*span)-.052,span-.18);
      float blur=.035+min(.27,-q.y/sun.y*.56);
      float shade=1.-smoothstep(-blur,blur,min(body,min(wing,tail)));
      color*=1.-shade*(.44-blur)*opacity*direct*smoothstep(.025,.16,sun.y);
    }
  }
  pixel=vec4(color,1.);
}`

const geometry = `#version 300 es
${scene}
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 pigment;
uniform mat3 basis;
uniform float size;
uniform highp int kind;
out vec3 local;
out vec3 n;
out vec3 surface;
out vec3 point;
void main(){
  bool track=kind==1||kind==4;
  vec3 world=track ? pos+normal*size : center+basis*pos*size;
  if(track) world-=normalize(pos)*pigment.y*smoothstep(.12,.93,zoom);
  local=pos;
  point=world*camera;
  n=(track ? normal : basis*normal)*camera;
  surface=pigment;
  float w=eye-point.z;
  gl_Position=vec4((focus*point.xy-offset*w)/halfScreen,-point.z,w);
}`
const material = `#version 300 es
${scene}
uniform highp int kind;
uniform float progress;
uniform float opacity;
uniform float segments;
uniform float emphasis;
uniform sampler2D flags;
uniform float cell;
in vec3 local;
in vec3 n;
in vec3 surface;
in vec3 point;
out vec4 pixel;
void main(){
  vec3 N=normalize(n);
  vec3 V=normalize(vec3(0.,0.,eye)-point);
  vec3 L=normalize(sunFromEarth-point);
  // A jet can still be in direct sunlight beyond the surface terminator.
  float horizon=sqrt(max(0.,dot(point,point)-1.));
  float sunlight=smoothstep(-.035,.035,dot(point,L)+horizon);
  float diffuse=max(0.,dot(N,L))*sunlight;
  float rim=pow(1.-clamp(dot(N,V),0.,1.),3.);
  if(kind==4){
    if(zoom<=.05 && surface.x>progress && fract((1.-surface.x)*segments)>.46) discard;
    pixel=vec4(.006,.02,.047,opacity*.34);
  }else if(kind==3){
    float d=length(local.xy);
    float shadow=1.-smoothstep(.18,1.,d);
    float ring=1.-smoothstep(.025,.23,abs(d-.47));
    pixel=vec4(mix(vec3(.01,.06,.12),vec3(.96,.89,.7),ring),opacity*(shadow*.64+ring*.42));
  }else if(kind==2){
    vec2 uv=clamp(surface.xy,.022,.978);
    vec3 flag=texture(flags,vec2((cell+uv.x)/7.,uv.y)).rgb;
    // Soft, diffuse finish. Carry the same pigment over the sides and tip.
    float light=.61+.32*diffuse+.30*max(N.z,0.)+.055*sunlight;
    vec3 clay=flag*light+vec3(.052,.06,.078)*(.38+diffuse);
    clay+=vec3(.91,.94,1.)*rim*.19;
    pixel=vec4(clay,opacity);
  }else if(kind==1){
    float t=surface.x;
    if(zoom>.05){
      float pulse=1.-smoothstep(0.,.053,abs(t-progress));
      vec3 amber=vec3(1.,.69,.24);
      vec3 trail=mix(vec3(.43,.81,1.),amber,t);
      trail=mix(trail,vec3(1.,.74,.2),emphasis);
      pixel=vec4(mix(trail,vec3(1.),pulse),opacity*(.81+.19*pulse));
      return;
    }
    if(t>progress && fract((1.-t)*segments)>.46) discard;
    vec3 trail = mix(vec3(1.,.99,.81),vec3(1.,1.,1.),t);
    vec3 paint = t>progress ? vec3(.93,1.,1.) : trail;
    pixel=vec4(paint*(.91+diffuse*.12),opacity*(t>progress?.92:1.));
  }else{
    vec3 ink=vec3(.035,.085,.16);
    vec3 gold=vec3(1.,.62,.08);
    vec3 paint=surface;
    float x=local.x, y=local.y, span=abs(local.z);
    if(surface.r<0.){
      float line=y-.42*max(0.,-.17-x);
      paint=line<-.016?ink:(line<-.002?gold:vec3(1.,.99,.965));
      // The windshield wraps the nose, with a narrow centre post.
      float glass=x+.54*span;
      if(glass>.407 && glass<.451 && span>.003 && y>.013 && y<.057)
        paint=mix(ink,vec3(.27,.51,.65),smoothstep(.014,.051,y));
      float window=length(vec2(mod(x+.018,.037)-.0185,(y-.031)*.76));
      if(x>-.197 && x<.313 && window<.0095) paint=ink;
    }else if(surface.g<0.){
      float edge=x+span*.54;
      paint=mix(vec3(.69,.77,.86),vec3(.99,.995,1.),smoothstep(-.05,.12,edge));
      if(edge>.199-.33*max(0.,span-.16)) paint=vec3(.66,.73,.81);
      if(abs(x+.105+.075*span)<.004 && span>.134 && span<.417) paint*=.66;
      if(span>.428) paint=ink;
    }else if(surface.b<0.){
      paint=(x+.88*y>-.304 || y>.187)?gold:ink;
    }
    vec3 ambient=vec3(.67,.73,.82)+.11*N.y;
    vec3 color=paint*(ambient+.53*diffuse*vec3(1.,.95,.87));
    color+=vec3(1.,.9,.68)*.11*sunlight*pow(max(0.,dot(N,normalize(L+V))),12.);
    color=mix(color,vec3(.15,.33,.46),rim*.27);
    pixel=vec4(color,opacity);
  }
}`

function pipeline(gl, vertex, fragment) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const error = gl.getProgramInfoLog(program)
    gl.deleteProgram(program)
    throw new Error(error)
  }
  const field = (name) => gl.getUniformLocation(program, name)
  return {
    program,
    camera: field('camera'),
    center: field('center'),
    basis: field('basis'),
    size: field('size'),
    kind: field('kind'),
    viewport: field('viewport'),
    lens: field('lens'),
    sunFromEarth: field('sunFromEarth'),
    skySun: field('skySun'),
    zoom: field('zoom'),
    progress: field('progress'),
    opacity: field('opacity'),
    segments: field('segments'),
    cloudOffset: field('cloudOffset'),
    emphasis: field('emphasis'),
    cell: field('cell'),
  }
}

function upload(gl, { vertices, indices }) {
  const vao = gl.createVertexArray()
  const data = gl.createBuffer(),
    elements = gl.createBuffer()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER, data)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(vertices), gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW)
  for (let i = 0; i < 3; i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, i * 12)
  }
  gl.bindVertexArray(null)
  return {
    draw() {
      gl.bindVertexArray(vao)
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0)
      gl.bindVertexArray(null)
    },
    dispose() {
      gl.deleteVertexArray(vao)
      gl.deleteBuffer(data)
      gl.deleteBuffer(elements)
    },
  }
}

function setView(gl, shader, camera, view, zoom, sun) {
  gl.useProgram(shader.program)
  gl.uniformMatrix3fv(shader.camera, false, camera)
  gl.uniform3fv(shader.sunFromEarth, sun.sunFromEarth)
  gl.uniform4f(shader.viewport, view.width / 2, view.height / 2, view.cy - view.height / 2, view.eye)
  gl.uniform2f(shader.lens, view.focus, view.r)
  gl.uniform1f(shader.zoom, zoom)
}

const clamp = (x) => Math.max(0, Math.min(1, x))
function pop(t) {
  if (t <= 0) return 0
  if (t >= 1) return 1
  return 1 - Math.exp(-6.8 * t) * (Math.cos(12 * t) + 0.56 * Math.sin(12 * t))
}

// If WebGL is unavailable, each still is a render of the same route and aircraft.
export function createGlobe(canvas, rotation, driftX, driftY, zoom, onArrival) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    depth: true,
  })
  if (!gl) return
  let ground, flight
  try {
    ground = pipeline(gl, quad, earth)
    flight = pipeline(gl, geometry, material)
  } catch (error) {
    if (ground) gl.deleteProgram(ground.program)
    if (import.meta.env.DEV) console.warn(error)
    return
  }
  const jet = upload(gl, aircraftMesh())
  const paths = examples.map((r) => upload(gl, pathMesh(r)))
  const pin = upload(gl, pinMesh())
  // A small contact shadow gives the tip a foothold on the globe.
  const contact = upload(gl, {
    vertices: [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].flatMap(([x, y]) => [x, y, 0, 0, 0, 1, 0, 0, 0]),
    indices: [0, 1, 2, 0, 2, 3],
  })
  const buttons = canvas.closest('.world').querySelectorAll('.node')
  const map = canvas.parentElement
  let width = 0,
    height = 0
  const resize = new ResizeObserver(() => {
    width = map.clientWidth
    height = map.clientHeight
    const density = Math.min(2.25, 1320 / width)
    canvas.width = Math.round(width * density)
    canvas.height = Math.round(height * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    schedule()
  })
  resize.observe(map)
  const textures = [
    ['atlas', 'land-50m.png', ground],
    ['lights', 'night-lights.webp', ground],
    ['flags', 'route-flags.svg', flight],
    ['dayMap', 'earth-day.webp', ground],
    ['clouds', 'earth-clouds.webp', ground],
  ]
  const maps = textures.map(() => gl.createTexture())
  const images = maps.map(() => new Image())
  let ready = false,
    running = false,
    frame = 0,
    previous = 0,
    progress = 0.39,
    selected = 0
  let cloudOffset = 0
  let entered = 0
  let focused = -1
  const weights = Array(buttons.length).fill(0)
  function draw(time) {
    if (!ready || !width || !height) return
    const z = clamp(zoom.get())
    const view = projection(width, height, z)
    const value = rotation.get(),
      routeIndex = wrap(Math.round(value)),
      route = examples[routeIndex]
    if (selected !== routeIndex) {
      entered = time
      selected = routeIndex
      progress = running ? 0.13 : 0.42
    }
    const drift = (1 - z) * 0.011
    const camera = cameraAt(value, driftX.get() * drift, driftY.get() * drift, z)
    const fade = Math.max(0, Math.min(1, (0.5 - Math.abs(value - Math.round(value))) * 6))
    const pose = poseAt(route, progress)
    const travel = Math.min(progress, 1 - progress)
    const scale = clamp((travel - 0.035) * 6)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.BLEND)
    const wide = clamp((z - 0.05) * 1.8)
    const close = 1 - wide
    const sun = solarFrame(view)
    setView(gl, ground, camera, view, z, sun)
    gl.uniform3fv(ground.skySun, sun.skySun)
    gl.uniform1f(ground.cloudOffset, cloudOffset)
    gl.uniform3fv(ground.center, pose.position)
    gl.uniformMatrix3fv(ground.basis, false, pose.basis)
    const planeSize = Math.min(0.226, route.angle * 0.49) * scale * close
    gl.uniform1f(ground.size, planeSize)
    gl.uniform1f(ground.opacity, fade)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND)
    setView(gl, flight, camera, view, z, sun)
    gl.uniformMatrix3fv(flight.basis, false, pose.basis)
    gl.uniform3fv(flight.center, pose.position)
    gl.uniform1f(flight.segments, Math.round(36 * route.angle))

    weights.forEach((w, i) => {
      weights[i] += ((i === focused ? 1 : 0) - w) * (running ? 0.23 : 1)
    })
    for (let i = 0; i < examples.length; i++) {
      if (i !== routeIndex && !wide) continue
      gl.uniform1f(flight.emphasis, weights[i])
      const stroke = Math.max(0.0038, (0.78 + 0.7 * weights[i]) / view.r)
      gl.uniform1f(flight.progress, wide ? (progress * 4 + i * 0.31) % 1 : progress)
      gl.uniform1f(flight.opacity, i === routeIndex ? fade * close + wide : wide)
      // A fine dark keyline keeps the route legible over sunlit clouds.
      gl.uniform1i(flight.kind, 4)
      gl.uniform1f(flight.size, stroke + 0.65 / view.r)
      gl.depthMask(false)
      paths[i].draw()
      gl.depthMask(true)
      gl.uniform1i(flight.kind, 1)
      gl.uniform1f(flight.size, stroke)
      paths[i].draw()
    }
    if (planeSize > 0.001 && fade > 0) {
      gl.uniform1i(flight.kind, 0)
      gl.uniform1f(flight.opacity, fade)
      gl.uniform1f(flight.size, planeSize)
      jet.draw()
    }

    // Use projected sizes so far-away pins stay readable on a phone.
    // The map pins are annotations. Keep their full silhouettes on the
    // visible hemisphere, including where the ground slopes toward the eye.
    gl.clear(gl.DEPTH_BUFFER_BIT)
    if (!entered) entered = time
    const entry = running ? pop((time - entered) / 600) : 1
    const gap = Math.abs(value - Math.round(value))
    const retract = 1 - clamp((gap - 0.055) / 0.34) ** 2
    const detail = Math.min(43, width * 0.098)
    const overview = Math.min(29, width * 0.082)
    const contactAxes = camera.map((v, k) => (k >= 3 && k < 6 ? v * 0.4 : v))
    const drawPin = (point, i) => {
      const hub = i === examples.length
      const at = project(camera, point, view)
      const front = point[0] * camera[6] + point[1] * camera[7] + point[2] * camera[8]
      // India shares the camera move but never retracts with an origin.
      const landing = pop((z - 0.31 - i * 0.046) / 0.41)
      const full = hub || i === routeIndex
      const size = full
        ? (detail * (1 - z) + overview * z) * (hub ? 1 : entry * retract * (1 - wide) + wide)
        : landing * overview
      const button = buttons[i]
      if (size < 0.2 || !at.visible) {
        button.style.visibility = 'hidden'
        return
      }
      const axes = pinBasis(camera, point)
      const unit = (view.eye - front) / view.focus
      const s = size * (1 + 0.12 * weights[i])
      gl.uniform3fv(flight.center, point)
      gl.uniform1f(flight.opacity, 1)
      gl.uniform1i(flight.kind, 3)
      gl.uniformMatrix3fv(flight.basis, false, contactAxes)
      gl.uniform1f(flight.size, s * 0.33 * unit)
      gl.depthMask(false)
      contact.draw()
      gl.depthMask(true)
      gl.uniform1f(flight.cell, i)
      gl.uniform1i(flight.kind, 2)
      gl.uniformMatrix3fv(flight.basis, false, axes)
      gl.uniform1f(flight.size, s * unit)
      pin.draw()
      // Project the unhovered face so a spring never moves its own hit target.
      const head = point.map((x, k) => x + unit * size * (axes[3 + k] * 0.63 + axes[6 + k] * 0.2))
      const target = project(camera, head, view)
      button.style.left = target.x.toFixed(2) + 'px'
      button.style.top = target.y.toFixed(2) + 'px'
      button.style.visibility = size > 10 ? '' : 'hidden'
    }
    examples.forEach((r, i) => drawPin(r.start, i))
    drawPin(destination, examples.length)
  }
  function tick(time) {
    frame = 0
    if (running && previous) {
      const elapsed = Math.min(60, time - previous)
      cloudOffset = (cloudOffset - elapsed * 0.00000019) % 1
      progress += elapsed / 11500
      if (progress >= 1) {
        progress = 0
        if (zoom.get() < 0.01) onArrival()
      }
    }
    previous = time
    draw(time)
    if (running) schedule()
  }
  function schedule() {
    if (ready && !frame) frame = requestAnimationFrame(tick)
  }
  function fallback() {
    ready = false
    cancelAnimationFrame(frame)
    frame = 0
    delete canvas.dataset.ready
    for (const pin of buttons) {
      pin.style.left = ''
      pin.style.top = ''
      pin.style.visibility = ''
    }
  }
  canvas.addEventListener('webglcontextlost', fallback)
  const unsubscribe = [rotation, driftX, driftY, zoom].map((v) => v.on('change', schedule))
  let loaded = 0
  function loadMaps() {
    if (++loaded !== images.length || gl.isContextLost()) return
    images.forEach((image, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, maps[i])
      const [sampler, , { program }] = textures[i]
      const mono = sampler === 'atlas' || sampler === 'clouds'
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        mono ? gl.R8 : gl.RGBA,
        mono ? gl.RED : gl.RGBA,
        gl.UNSIGNED_BYTE,
        image,
      )
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.useProgram(program)
      gl.uniform1i(gl.getUniformLocation(program, sampler), i)
    })
    gl.enable(gl.DEPTH_TEST)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    ready = true
    canvas.dataset.ready = 'true'
    schedule()
  }
  images.forEach((image, i) => {
    image.onload = loadMaps
    image.src = '/media/' + textures[i][1]
  })
  return {
    highlight(index) {
      focused = index
      schedule()
    },
    play(enabled) {
      running = enabled
      previous = 0
      schedule()
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', fallback)
      for (const image of images) image.onload = null
      fallback()
      unsubscribe.forEach((off) => off())
      resize.disconnect()
      contact.dispose()
      pin.dispose()
      jet.dispose()
      paths.forEach((p) => p.dispose())
      for (const texture of maps) gl.deleteTexture(texture)
      gl.deleteProgram(flight.program)
      gl.deleteProgram(ground.program)
    },
  }
}
