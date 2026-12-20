import {
  Color, DataTexture, DirectionalLight, EquirectangularReflectionMapping, HemisphereLight,
  NeutralToneMapping, OrthographicCamera, PCFShadowMap, PerspectiveCamera, Scene,
  DataUtils, HalfFloatType, RGBAFormat, Vector3, WebGLRenderer,
} from 'three'

// Broad lights and a dark horizon give polished metal a clear shape while
// the painted parts stay soft. No HDR download or third-party environment.
function reflectionMap() {
  const width=256,height=128
  const pixels=new Uint16Array(width*height*4)
  const half=DataUtils.toHalfFloat
  for(let y=0;y<height;y++){
    const v=y/height
    const sky=Math.max(0,Math.min((v-.45)/.24,1))
    for(let x=0;x<width;x++){
      const u=x/width
      const panel=(a,b,e)=>Math.min(1,Math.max(0,Math.min((u-a)/e,(b-u)/e)))
      const strip=(panel(.05,.236,.035)*1.15+panel(.33,.403,.014)*1.06+
        panel(.5,.559,.018)*.9+panel(.735,.891,.03)*1.85)
        * Math.max(0,Math.min(1,(v-.43)*9,(.88-v)*7))
      const light=.047+sky*.28+strip*1.77+Math.max(0,.47-v)*.6
      const offset=(y*width+x)*4
      pixels[offset]=half(light*1.016)
      pixels[offset+1]=half(light)
      pixels[offset+2]=half(light*(.964+sky*.067))
      pixels[offset+3]=half(1)
    }
  }
  const texture=new DataTexture(pixels,width,height,RGBAFormat,HalfFloatType)
  texture.mapping=EquirectangularReflectionMapping
  texture.needsUpdate=true
  return texture
}

export function studio(canvas,{span=14,center=0,perspective=false,shadowSize=1024}={}) {
  const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true})
  if(!context)throw new Error('WebGL 2 is unavailable')
  const renderer=new WebGLRenderer({canvas,context,alpha:true,antialias:true})
  const scene=new Scene()
  const camera=perspective?new PerspectiveCamera(27,1,.08,90):new OrthographicCamera(-5,5,4,-4,.08,90)
  renderer.setClearColor(new Color(0),0)
  renderer.toneMapping=NeutralToneMapping
  renderer.toneMappingExposure=1.07
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=PCFShadowMap
  scene.environment=reflectionMap()
  scene.environmentIntensity=.58
  scene.add(new HemisphereLight(0xfff6ef,0xcab39f,.83))
  const sun=new DirectionalLight(0xffe7c7,2.37)
  sun.position.set(center-6,11,6.8)
  sun.target.position.set(center,0,0)
  sun.castShadow=true
  sun.shadow.mapSize.set(shadowSize,shadowSize)
  sun.shadow.radius=3.4
  sun.shadow.bias=-.00028
  sun.shadow.normalBias=.018
  const q=span*.55
  Object.assign(sun.shadow.camera,{left:-q,right:q,top:q,bottom:-q,near:1,far:32})
  sun.shadow.camera.updateProjectionMatrix()
  const rim=new DirectionalLight(0xc6e6ff,2.0)
  rim.position.set(3.6,5.6,-6.8)
  const fill=new DirectionalLight(0xf5f8ff,.66)
  fill.position.set(4,1.5,7.1)
  scene.add(sun.target,sun,rim,fill)
  let aspect=1
  const target=new Vector3()
  function resize(width,height,scale=1) {
    if(!width||!height)return
    aspect=width/height
    renderer.setSize(Math.round(width*scale),Math.round(height*scale),false)
    if(perspective){camera.aspect=aspect;camera.updateProjectionMatrix()}
  }
  function view(x,y,z,angle,elevation,width) {
    const height=width/aspect
    let r=24
    if(perspective)r=height/(2*Math.tan(camera.fov*Math.PI/360))
    else {
      camera.left=-width/2;camera.right=width/2
      camera.top=height/2;camera.bottom=-height/2
      camera.updateProjectionMatrix()
    }
    target.set(x,y,z)
    camera.position.set(
      x+Math.sin(angle)*Math.cos(elevation)*r,y+Math.sin(elevation)*r,z+Math.cos(angle)*Math.cos(elevation)*r
    )
    camera.lookAt(target)
  }
  const draw=()=>renderer.render(scene,camera)
  function dispose() {
    scene.environment.dispose()
    sun.shadow.dispose()
    scene.clear()
    renderer.dispose()
  }
  return {scene,camera,view,draw,resize,dispose,renderer}
}
