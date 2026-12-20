import {
  solarFrame,
  blendHeading,
  projection,
  destination,
  examples,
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
uniform sampler2D atlas;
uniform vec3 cargo;
uniform float shadow;
in vec2 uv;
out vec4 pixel;
const float pi=3.14159265;
// A satin graphite model in a fixed lighting rig. Lighting is in view space
// so the reflected light runs over the relief as you turn the globe.
float hash(vec2 p) {
  vec3 p3=fract(p.xyx*vec3(.1031,.103,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec2 coord(vec3 loc) {
  return vec2(.5)+vec2(atan(loc.y,loc.x),asin(clamp(loc.z,-1.,1.)))/vec2(2.*pi,-pi);
}
float softbox(vec3 N,vec3 V,vec3 lamp,float strength){
  return pow(max(0., dot(N,normalize(lamp+V))),strength);
}
float sigmoid(float d,float aa) {
  return 1.-smoothstep(-aa,aa,d);
}
void main() {
  vec2 screen=(uv*2.-1.)*halfScreen+offset;
  vec2 xy=screen/radius;
  float r=length(xy);
  float grain=hash(floor(gl_FragCoord.xy))-.5;
  float edgeLight=smoothstep(-.8,1.,dot(normalize(xy),vec2(-.66,.75)));
  if (r>1.) {
    gl_FragDepth=.99;
    pixel=vec4(0.);
    return;
  }
  vec3 ray=normalize(vec3(screen,-focus));
  float b=-eye*ray.z;
  vec3 N=vec3(0.,0.,eye)+ray*(b-sqrt(max(0.,b*b-eye*eye+1.)));
  gl_FragDepth=.5-.5*N.z/(eye-N.z);
  vec3 V=-ray;
  vec3 loc=normalize(camera*N);
  vec2 st=coord(loc);
  vec3 key=normalize(vec3(-.49,.78,.4));
  float side=clamp(dot(N,V),0.,1.);
  float rim=pow(1.-side,3.4);
  float keyLight=clamp(dot(N,key),0.,1.);
  float bounce=softbox(N,V,vec3(.94,.78,-.61),14.);
  vec3 steel=vec3(.049,.052,.065)+vec3(.1,.103,.109)*keyLight;
  steel+=vec3(.052,.054,.058)*softbox(N,V,key,5.);
  steel+=vec3(.071,.085,.104)*bounce;
  steel+=vec3(.014,.015,.019)*softbox(N,V,vec3(-.1,.45,.2),6.);
  // A low energy fill keeps the night-facing edge visible.
  steel+=vec3(.14,.135,.118)*softbox(N,V,vec3(-.41,.48,-.91),42.);
  vec3 metal=vec3(.183,.19,.205)+vec3(.326,.323,.315)*keyLight;
  metal+=vec3(.053,.060,.071)*bounce;
  metal+=vec3(.13,.11,.09)*softbox(N,V,vec3(-.23,.76,-.13),12.);
  vec3 color=steel;
  // Rows follow latitude, with fewer studs per row near each pole.
  float rows=float(textureSize(atlas,0).y);
  float row=floor(st.y*rows);
  float columns=max(1.,floor(rows*2.*sin(pi*(row+.5)/rows)+.5));
  vec2 cells=vec2(columns,rows);
  vec2 point=fract(st*cells)-.5;
  ivec2 site=ivec2(min(floor(st*cells),cells-1.));
  float land=texelFetch(atlas,site,0).r;
  float scale=max(1.,pi*focus/((eye-N.z)*rows));
  float aa=min(.345,.57/(scale*max(.24,side)));
  float roundness=.318;
  float d=length(point);
  float relief=length(point+vec2(.02,.07));
  float disc=sigmoid(d-roundness,aa);
  float ink=sigmoid(relief-.37,aa);
  float shade=sigmoid(length(point-vec2(.036,.101))-.34,aa);
  float bevel=clamp(.52+1.95*(point.y+.47*point.x),0.,1.);
  float cap=exp(-16.*dot(point+vec2(.09,.18),point+vec2(.09,.18)));
  vec3 pore=metal*(1.012-.26*bevel)+vec3(.076,.075,.075)*cap;
  color=mix(color,color*(1.-.46*shade)+.038*ink,land);
  color=mix(color,pore,disc*land);
  color=mix(steel,color,min(1.,.5+side*3.));
  color+=vec3(1.,.788,.437)*pow(1.-side,6.5)*(.47*edgeLight);
  color+=vec3(.289,.304,.375)*rim*(.82-.42*edgeLight);
  color+=vec3(.135,.128,.118)*pow(1.-side,14.);
  // A soft contact shadow follows the miniature across the shell.
  vec3 beneath=normalize(cargo+vec3(.034,-.056,.022));
  vec3 delta=N-beneath;
  color*=1.-shadow*.31*exp(-dot(delta,delta)*226.);
  pixel=vec4(color+grain*.018,1.-smoothstep(.9965,1.,r));
}
`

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
uniform float emphasis;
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
    pixel=vec4(1.,.50,.04,opacity*.1*max(0.,dot(N,V)));
  }else if(kind==3){
    float d=length(local.xy);
    float shade=1.-smoothstep(.33,.94,d);
    float metal=1.-smoothstep(.42,.49,d);
    float light=1.-smoothstep(.245,.298,d);
    float ring=1.-smoothstep(.011,.077,abs(d-.605));
    vec3 pin=mix(vec3(.034,.035,.043),vec3(.34,.34,.325)+local.y*.75,metal);
    pin=mix(pin,vec3(1.,.687,.107)+vec3(.15,.26,.4)*(1.-smoothstep(.0,.25,d)),light);
    pin+=vec3(.83,.48,.17)*ring;
    pixel=vec4(pin,opacity*max(max(ring*.64,light),shade));
  }else if(kind==1){
    float t=surface.x;
    float pulse=1.-smoothstep(.005,.119,abs(t-progress));
    vec3 amber=vec3(1.,.65,.12);
    vec3 signal=mix(vec3(.60,.562,.53),amber,emphasis);
    vec3 fill=zoom>.12?signal:mix(vec3(1.,.645,.076),vec3(1.,.787,.35),smoothstep(-.05,.09,t-progress));
    pixel=vec4(mix(fill,vec3(1.,.983,.79),pulse),opacity*(.9+.1*diffuse));
  }else{
    vec3 key=normalize(vec3(-.4,.68,.54));
    float light=.47+.31*max(0.,N.z)+.3*max(0.,dot(N,key)) + .14*diffuse;
    vec3 underside=vec3(.796,.808,.841);
    vec3 shell=vec3(1.,.995,.944);
    vec3 paint=mix(underside,shell,smoothstep(-.04,.15,local.y));
    if(surface.b<0. || abs(local.z)>.444 || surface.y>.3 &&surface.y<.68 && surface.z<.2)paint=vec3(1.,.67,.113);
    if(surface.r<0.){
      float span=abs(local.z);
      float glass=local.x+.57*span;
      if(glass>.395 && glass<.473 && local.y>.020 && local.y<.09)paint=vec3(.097,.115,.136);
      vec2 window=vec2(mod(local.x+.21,.103)-.0515,(local.y-.054)*.84);
      if(local.x>-.21 && local.x<.21 && length(window)<.019)paint=vec3(.18,.188,.22);
    }
    if(surface.x>.38&&surface.z>.47)paint=vec3(.78,.79,.81);
    if(surface.x>.0&&surface.x<.1)paint=vec3(.11,.12,.13);
    float soft=pow(max(0.,dot(N,normalize(key+V))),17.);
    float glint=pow(max(0.,dot(N,normalize(L+V))),23.);
    vec3 color=paint*light+vec3(1.,.94,.79)*(.21*soft+.22*glint+.23*rim);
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
    cargo: field('cargo'),
    shadow: field('shadow'),
    zoom: field('zoom'),
    progress: field('progress'),
    opacity: field('opacity'),
    emphasis: field('emphasis'),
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
export function createGlobe(canvas, rotation, driftX, driftY, zoom, { onArrival, onReady, initial }) {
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
  // All seven inset indicator lights share one quad.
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
    if (!width || !height) return
    const density = Math.min(2, 1440 / width)
    canvas.width = Math.round(width * density)
    canvas.height = Math.round(height * density)
    gl.viewport(0, 0, canvas.width, canvas.height)
    schedule()
  })
  resize.observe(map)
  const atlas = gl.createTexture()
  let ready = false
  let painted = false
  let running = false
  let frame = 0
  let previous = 0
  let progress = 0.42
  let selected = initial
  let from = examples[selected]
  let focused = -1
  let landed = 0
  let disposed = false
  const weights = Array(buttons.length).fill(0)
  const stations = [...examples.map((route) => route.start), destination]
  const heading = () => blendHeading(from, examples[selected], clamp(rotation.get()))

  function draw() {
    if (!ready || !width || !height) return
    const z = clamp(zoom.get())
    const view = projection(width, height, z)
    const route = examples[selected]
    const amount = (1 - z) * 0.011
    const camera = cameraAt(heading(), driftX.get() * amount, driftY.get() * amount, z)
    const reveal = clamp((rotation.get() - 0.23) / 0.72)
    const pose = poseAt(route, progress)
    const travel = Math.min(progress, 1 - progress)
    const scale = clamp((travel - 0.035) * (route.angle < 0.425 ? 3.65 : 5.5))
    const wide = clamp((z - 0.05) * 1.8)
    const close = 1 - wide
    const sun = solarFrame(view)
    const planeSize = Math.min(0.152, route.angle * 0.37) * scale * close

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.disable(gl.BLEND)
    setView(gl, ground, camera, view, z, sun)
    const relative = [0, 3, 6].map((i) => pose.position.reduce((sum, x, k) => sum + x * camera[i + k], 0))
    gl.uniform3fv(ground.cargo, relative)
    gl.uniform1f(ground.shadow, scale * close * reveal)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.enable(gl.BLEND)
    setView(gl, flight, camera, view, z, sun)
    gl.uniformMatrix3fv(flight.basis, false, pose.basis)
    gl.uniform3fv(flight.center, pose.position)

    weights.forEach((w, i) => {
      weights[i] += ((i === focused ? 1 : 0) - w) * (running ? 0.23 : 1)
    })
    for (let i = 0; i < examples.length; i++) {
      if (i !== selected && !wide) continue
      const active = i === selected
      const emphasis = Math.max(weights[i], active && focused < 0 ? 0.87 : 0)
      const stroke = (1.02 + 0.43 * weights[i]) / view.r
      gl.uniform1f(flight.emphasis, emphasis)
      gl.uniform1f(flight.progress, wide ? (progress * 3 + i * 0.31) % 1 : progress)
      gl.uniform1f(flight.opacity, active ? reveal * close + wide : wide * (0.69 + emphasis * 0.31))
      // The amber wire is lightly reflected in the satin surface.
      gl.uniform1i(flight.kind, 4)
      gl.uniform1f(flight.size, stroke + 3.35 / view.r)
      gl.depthMask(false)
      paths[i].draw()
      gl.depthMask(true)
      gl.uniform1i(flight.kind, 1)
      gl.uniform1f(flight.size, stroke)
      paths[i].draw()
    }
    if (planeSize > 0.001 && reveal > 0) {
      gl.uniform1i(flight.kind, 0)
      gl.uniform1f(flight.opacity, reveal)
      gl.uniform1f(flight.size, planeSize)
      jet.draw()
    }

    // The brass collars and the buttons share the projected contact point.
    // A growing light never moves its own hit target. India stays planted.
    gl.disable(gl.DEPTH_TEST)
    gl.uniform1i(flight.kind, 3)
    gl.uniformMatrix3fv(flight.basis, false, camera)
    const detail = Math.min(17, width * 0.044)
    const overview = Math.min(14, width * 0.038)
    const arrival = running ? Math.sin(Math.PI * clamp((progress - 0.89) / 0.11)) : 0
    stations.forEach((point, i) => {
      const hub = i === examples.length
      const primary = hub || i === selected
      const button = buttons[i]
      const contactPoint = project(camera, point, view)
      const visibility = primary ? (hub ? 1 : Math.max(wide, reveal)) : clamp((z - 0.27 - i * 0.04) / 0.46)
      const size = primary ? detail * (1 - z) + overview * z : overview
      if (!contactPoint.visible || visibility < 0.005) {
        if (button.style.visibility !== 'hidden') button.style.visibility = 'hidden'
        return
      }
      const depth = point.reduce((sum, x, k) => sum + x * camera[k + 6], 0)
      const unit = (view.eye - depth) / view.focus
      const lift = 1 + weights[i] * 0.29 + (hub ? arrival * 0.28 * close : 0)
      gl.uniform3fv(flight.center, point)
      gl.uniform1f(flight.opacity, visibility)
      gl.uniform1f(flight.size, unit * size * lift * pop(visibility))
      contact.draw()
      const x = contactPoint.x.toFixed(2) + 'px'
      const y = contactPoint.y.toFixed(2) + 'px'
      const state = visibility > 0.28 ? '' : 'hidden'
      if (button.style.left !== x) button.style.left = x
      if (button.style.top !== y) button.style.top = y
      if (button.style.visibility !== state) button.style.visibility = state
    })
    gl.enable(gl.DEPTH_TEST)
    // A decoded texture can arrive before the first non-zero resize. Leave
    // the matching still in place until there really is a frame to show.
    if (!painted && !gl.isContextLost()) {
      painted = true
      canvas.dataset.ready = 'true'
      onReady(true)
    }
  }

  function tick(time) {
    frame = 0
    if (running && previous) {
      const elapsed = Math.min(60, time - previous)
      if (progress === 1) {
        landed += elapsed
        if (landed > 440) {
          landed = 0
          progress = 0
          if (zoom.get() < 0.01) onArrival()
        }
      } else progress = Math.min(1, progress + elapsed / 8900)
    }
    previous = time
    draw()
    if (running) schedule()
  }
  function schedule() {
    if (ready && !frame) frame = requestAnimationFrame(tick)
  }

  function fallback(event) {
    // Opt in to restoration. The component rebuilds GPU resources after
    // WebKit restores the drawing context, retaining the selected route.
    event?.preventDefault()
    ready = false
    painted = false
    cancelAnimationFrame(frame)
    frame = 0
    delete canvas.dataset.ready
    for (const pin of buttons) {
      pin.style.left = ''
      pin.style.top = ''
      pin.style.visibility = ''
    }
    if (!disposed) onReady(false)
  }

  const unsubscribe = [rotation, driftX, driftY, zoom].map((v) => v.on('change', schedule))
  canvas.addEventListener('webglcontextlost', fallback)
  const image = new Image()
  image.fetchPriority = 'low'
  image.onload = () => {
    if (disposed || gl.isContextLost()) return
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, atlas)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
    gl.useProgram(ground.program)
    gl.uniform1i(gl.getUniformLocation(ground.program, 'atlas'), 0)
    gl.enable(gl.DEPTH_TEST)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    ready = true
    schedule()
  }
  function loadSurface() {
    let retried = false
    image.onerror = () => {
      if (retried) {
        window.addEventListener('online', loadSurface, { once: true })
        return
      }
      retried = true
      image.src = '/media/route-surface.png?retry=1'
    }
    image.src = '/media/route-surface.png'
  }
  loadSurface()
  return {
    change(index, instant) {
      from = heading()
      selected = index
      landed = 0
      progress = running ? 0.17 : 0.42
      if (instant) rotation.jump(1)
      else {
        rotation.jump(0)
        rotation.set(1)
      }
      schedule()
    },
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
      disposed = true
      window.removeEventListener('online', loadSurface)
      image.onload = image.onerror = null
      canvas.removeEventListener('webglcontextlost', fallback)
      fallback()
      unsubscribe.forEach((off) => off())
      resize.disconnect()
      contact.dispose()
      jet.dispose()
      paths.forEach((p) => p.dispose())
      gl.deleteTexture(atlas)
      gl.deleteProgram(flight.program)
      gl.deleteProgram(ground.program)
    },
  }
}
