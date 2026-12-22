import {
  solarFrame,
  projection,
  destination,
  examples,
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
// Warm satin porcelain under a fixed softbox. Lighting is in view space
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
  vec3 key=normalize(vec3(-.62,.71,.43));
  float side=clamp(dot(N,V),0.,1.);
  // A wide, cool fill keeps the unlit edge legible against the warm shell.
  float rim=pow(1.-side,3.);
  float keyLight=clamp(dot(N,key)*.69+.34,0.,1.);
  float bounce=softbox(N,V,vec3(.82,.75,-.69),18.);
  vec3 shell=mix(vec3(.707,.691,.681),vec3(.967,.943,.914),keyLight);
  shell+=vec3(.047,.048,.048)*softbox(N,V,key,8.);
  shell+=vec3(.094,.097,.104)*bounce;
  shell+=vec3(.093,.074,.061)*softbox(N,V,vec3(-.41,.48,-.91),31.);
  vec3 metal=mix(vec3(.34,.32,.31),vec3(.55,.526,.5),keyLight);
  // Foreshortened rows converge toward the perimeter. Blend toward the
  // average tone there to avoid a moving moiré pattern at phone scale.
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
  float d=length(point);
  float disc=sigmoid(d-.305,aa);
  float bevel=clamp(.53-1.88*(point.y+.43*point.x),0.,1.);
  float catchLight=exp(-38.*dot(point-vec2(.09,.19),point-vec2(.09,.19)));
  vec3 pore=metal*(1.12-.37*bevel)+.18*catchLight;
  float edge=sigmoid(length(point-vec2(.018,.044))-.368,aa);
  vec3 color=mix(shell+.033*edge*land,pore,disc*land);
  color=mix(mix(shell,metal,.29*land),color,smoothstep(.36,1.65,scale*side));
  color-=vec3(.078,.075,.067)*rim;
  color+=vec3(.13,.117,.108)*pow(1.-side,7.)*(.36+edgeLight);
  // A soft contact shadow follows the miniature across the shell.
  vec3 beneath=normalize(cargo+vec3(.033,-.064,.022));
  vec3 delta=N-beneath;
  color*=1.-shadow*.36*exp(-dot(delta,delta)*221.);
  pixel=vec4(color+grain*.004,1.-smoothstep(.996,1.,r));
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
    pixel=vec4(.62,.32,.039,opacity*.085*max(0.,dot(N,V)));
  }else if(kind==3){
    // A recessed amber lens, rolled brass lip and a directional contact shadow.
    vec2 p=local.xy;
    float d=length(p);
    float aa=max(.025,fwidth(d)*.68);
    float shade=1.-smoothstep(.33,.90,length(p-vec2(.079,-.116)));
    float metal=1.-smoothstep(.572-aa,.572+aa,d);
    float light=1.-smoothstep(.345-aa,.345+aa,d);
    float k=dot(p,vec2(-.71,.86));
    float polish=smoothstep(-.41,.55,k+.11*sin(atan(p.y,p.x)*4.));
    vec3 brass=mix(vec3(.30,.167,.06),vec3(1.,.874,.608),polish);
    brass+=.18*exp(-441.*(d-.51)*(d-.51))-.18*exp(-1024.*(d-.372)*(d-.372));
    vec3 amber=mix(vec3(.761,.301,.002),vec3(1.,.789,.174),smoothstep(-.29,.34,k));
    amber+=vec3(1.,.85,.73)*.69*exp(-146.*dot(p-vec2(-.106,.146),p-vec2(-.106,.146)));
    vec3 pin=mix(vec3(.176,.12,.061),mix(brass,amber,light),metal);
    pixel=vec4(pin,opacity*max(.57*shade,metal));
  }else if(kind==1){
    float t=surface.x;
    float pulse=1.-smoothstep(.005,.119,abs(t-progress));
    vec3 amber=vec3(.968,.525,.018);
    vec3 signal=mix(vec3(.416,.358,.293),amber,emphasis);
    vec3 fill=zoom>.12?signal:mix(vec3(.966,.496,.016),vec3(.891,.427,.004),smoothstep(-.05,.09,t-progress));
    pixel=vec4(mix(fill,vec3(1.,.722,.102),pulse),opacity*(.9+.1*diffuse));
  }else{
    vec3 key=normalize(vec3(-.4,.68,.54));
    float light=.47+.31*max(0.,N.z)+.3*max(0.,dot(N,key)) + .14*diffuse;
    vec3 underside=vec3(.095,.099,.114);
    vec3 shell=vec3(.285,.29,.305);
    vec3 paint=mix(underside,shell,smoothstep(-.04,.15,local.y));
    if(surface.b<0. || abs(local.z)>.444 || surface.y>.3 &&surface.y<.68 && surface.z<.2)paint=vec3(1.,.67,.113);
    if(surface.r<0.){
      float span=abs(local.z);
      float glass=local.x+.57*span;
      if(glass>.395 && glass<.473 && local.y>.020 && local.y<.09)paint=vec3(.038,.043,.05);
      vec2 window=vec2(mod(local.x+.21,.103)-.0515,(local.y-.054)*.84);
      if(local.x>-.21 && local.x<.21 && length(window)<.019)paint=vec3(.776,.768,.697);
    }
    if(surface.x>.38&&surface.z>.47)paint=vec3(.416,.419,.427);
    if(surface.x>.0&&surface.x<.1)paint=vec3(.11,.12,.13);
    float soft=pow(max(0.,dot(N,normalize(key+V))),17.);
    float glint=pow(max(0.,dot(N,normalize(L+V))),23.);
    vec3 color=paint*light+vec3(1.,.94,.79)*(.24*soft+.245*glint+.19*rim);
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

// Both backends share the same shader programs. Return the coordinates of
// the actual lights so that hit areas always follow the rendered frame.
export function createSurface(canvas, image) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: false,
    antialias: true,
    depth: true,
  })
  if (!gl) throw new Error('WebGL unavailable')
  let ground, flight
  try {
    ground = pipeline(gl, quad, earth)
    flight = pipeline(gl, geometry, material)
  } catch (error) {
    if (ground) gl.deleteProgram(ground.program)
    throw error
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
  const atlas = gl.createTexture()
  const stations = [...examples.map((route) => route.start), destination]
  const weights = Array(stations.length).fill(0)
  gl.activeTexture(gl.TEXTURE0)
  gl.bindTexture(gl.TEXTURE_2D, atlas)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, image)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST)
  gl.useProgram(ground.program)
  gl.uniform1i(gl.getUniformLocation(ground.program, 'atlas'), 0)
  gl.enable(gl.DEPTH_TEST)
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

  function draw({ width, height, density, camera, progress, selected, reveal, z, focused, running }) {
    const pixelWidth = Math.round(width * density)
    const pixelHeight = Math.round(height * density)
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth
      canvas.height = pixelHeight
      gl.viewport(0, 0, pixelWidth, pixelHeight)
    }
    const view = projection(width, height, z)
    const route = examples[selected]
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
    const pins = Array(stations.length).fill(null)
    stations.forEach((point, i) => {
      const hub = i === examples.length
      const primary = hub || i === selected
      const contactPoint = project(camera, point, view)
      const visibility = primary ? (hub ? 1 : Math.max(wide, reveal)) : clamp((z - 0.27 - i * 0.04) / 0.46)
      const size = primary ? detail * (1 - z) + overview * z : overview
      if (!contactPoint.visible || visibility < 0.005) return
      const depth = point.reduce((sum, x, k) => sum + x * camera[k + 6], 0)
      const unit = (view.eye - depth) / view.focus
      const lift = 1 + weights[i] * 0.29 + (hub ? arrival * 0.28 * close : 0)
      gl.uniform3fv(flight.center, point)
      gl.uniform1f(flight.opacity, visibility)
      gl.uniform1f(flight.size, unit * size * lift * pop(visibility))
      contact.draw()
      if (visibility > 0.28) pins[i] = [contactPoint.x, contactPoint.y]
    })
    gl.enable(gl.DEPTH_TEST)
    if (!gl.isContextLost()) return pins
  }
  return {
    draw,
    dispose() {
      contact.dispose()
      jet.dispose()
      paths.forEach((p) => p.dispose())
      gl.deleteTexture(atlas)
      gl.deleteProgram(flight.program)
      gl.deleteProgram(ground.program)
    },
  }
}
