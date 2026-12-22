import { Texture, TextureLoader, ShaderChunk } from 'three'

// Losing a light map must leave a readable model. UV addresses must match
// the original offline bake, including the order of merged surfaces.
const maps = {consignment: 'osvcoh', dispatch: '13lyr25', plant: '1lac9e4', shop: 'pending'}

// Keep the shadow fixed to the caster on both edges of the penumbra.
// Nine bilinear comparisons form a 5x5 tent. The default PCF kernel
// rotates per screen pixel, visible as salt and pepper on a slow dolly.
const tent=[
  'vec2 c=shadowCoord.xy*shadowMapSize;',
  'vec2 o=floor(c+.5);',
  'vec2 f=c+.5-o;',
  'o=(o-.5)*texelSize;',
  'vec2 lo=4.-3.*f, hi=1.+3.*f;',
  'vec2 a=(3.-2.*f)/lo-2.;',
  'vec2 b=(3.+f)/7.;',
  'vec2 d=f/hi+2.;',
  'vec3 sx=vec3(a.x,b.x,d.x)*texelSize.x+o.x;',
  'vec3 sy=vec3(a.y,b.y,d.y)*texelSize.y+o.y;',
  'vec3 wx=vec3(lo.x,7.,hi.x), wy=vec3(lo.y,7.,hi.y);',
  'shadow=0.;',
  'for(int row=0;row<3;row++)for(int column=0;column<3;column++){',
  'shadow+=wx[column]*wy[row]*texture(shadowMap,vec3(sx[column],sy[row],shadowCoord.z));',
  '}',
  'shadow*=1./144.;',
].join('\n')
const smoothShadows=ShaderChunk.shadowmap_pars_fragment.replace(
  /float phi = interleavedGradientNoise\( gl_FragCoord\.xy \) \* PI2;[\s\S]*?\) \* 0\.2;/,tent,
)

// Plant light maps store three visibility terms. R is contact occlusion,
// G and B are the visibility of the large warm and cool softboxes.
const lights=ShaderChunk.lights_fragment_begin.replace(
  'getDirectionalLightInfo( directionalLight, directLight );',
  'getDirectionalLightInfo( directionalLight, directLight );\n'+
  'directLight.color*=UNROLLED_LOOP_INDEX==0?.07+.93*visibility.g:UNROLLED_LOOP_INDEX==1?.12+.88*visibility.b:1.;'
)
const bounce=ShaderChunk.aomap_fragment.replace('texture2D( aoMap, vAoMapUv ).r','visibility.r')+
  '\nreflectedLight.indirectDiffuse*=mix(vec3(1.,.86,.76),vec3(1.),visibility.r);'

function lightTexture(keep,name,invalidate) {
  const pixel=document.createElement('canvas')
  pixel.width=pixel.height=1
  const ctx=pixel.getContext('2d')
  ctx.fillStyle='#fff'
  ctx.fillRect(0,0,1,1)
  const texture=keep(new Texture(pixel))
  texture.flipY=false
  texture.anisotropy=4
  texture.needsUpdate=true
  const address='/media/'+name+'-light.webp'
  function load(retry){
    new TextureLoader().load(address+(retry?'?retry=1':''),result=>{
      texture.dispose()
      texture.image=result.image
      texture.needsUpdate=true
      result.dispose()
      invalidate?.()
    },undefined,()=>{if(!retry)load(true)})
  }
  load(false)
  return texture
}

export function finishes(materials,keep,name,key,invalidate) {
  if(typeof document==='undefined')return
  const studioBake=false
  const map=maps[name]===key?lightTexture(keep,name,invalidate):null
  for(const [finish,mat] of Object.entries(materials)){
    if(!mat.isMeshStandardMaterial)continue
    if(map){
      mat.aoMap=map
      mat.aoMapIntensity=1.02
    }
    if(name==='consignment'){
      if(finish==='metal'){mat.roughness=.268;mat.metalness=.84}
      if(finish==='paint'){mat.roughness=.395;mat.metalness=.075}
      if(finish==='kraft'){mat.roughness=.9}
    }
    if(studioBake){
      if(finish==='paint'){mat.roughness=.436;mat.metalness=.081}
      if(finish==='metal'){mat.roughness=.337;mat.metalness=.81}
      if(finish==='glass'){mat.roughness=.206;mat.metalness=.36}
    }
    mat.customProgramCacheKey=()=>name+'-'+finish
    mat.onBeforeCompile=shader=>{
      let fragment=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',smoothShadows)
      if(name==='consignment'){
        // Wide diffused light with a restrained fall-off at the bottom of
        // the bench. All samples are continuous in world and view space.
        const wash=[
          'vec3 p=vec3(-vViewPosition.xy,0.);',
          'float falloff=smoothstep(-1.9,1.67,p.y-p.x*.32);',
          'float key=mix(.74,1.14,falloff);',
          'outgoingLight*=mix(vec3(1.0,.972,.94),vec3(1.),falloff)*key;',
        ]
        if(finish==='glass')wash.push(
          'float pane=.18*p.x+.25*p.y;',
          'float strip=smoothstep(.08,.14,pane)*(1.-smoothstep(.205,.235,pane));',
          'outgoingLight+=vec3(.086,.092,.1)*strip;',
          'outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.22,.71,.07))),.58);',
        )
        fragment=fragment.replace('#include <opaque_fragment>',wash.join('\n')+'\n#include <opaque_fragment>')
      }
      if(map){
        if(studioBake)fragment=fragment.replace('#include <lights_fragment_begin>',
          'vec3 visibility=texture2D(aoMap,vAoMapUv).rgb;\n'+lights)
        fragment=fragment.replace('#include <aomap_fragment>',(studioBake?bounce:'#include <aomap_fragment>')+
          '\nreflectedLight.directDiffuse*=.58+.42*ambientOcclusion;reflectedLight.directSpecular*=.5+.5*ambientOcclusion;')
      }
      // A polished surround, a single reflection on the window and a dark
      // seal. Powder coat and metal get their character from light and
      // profile, without random changes to base colour or roughness.
      if(finish==='glass'){
        const glass=[
          'vec3 reflected=reflect(-geometryViewDir,normal);',
          'float panel=dot(reflected,normalize(vec3(-.79,.3,.44)));',
          'float soft=smoothstep(.52,.66,panel)*(1.-smoothstep(.76,.82,panel));',
          'outgoingLight+=vec3(.032,.047,.064)*soft;',
        ].join('\n')
        fragment=fragment.replace('#include <opaque_fragment>',glass+'\n#include <opaque_fragment>')
      }
      shader.fragmentShader=fragment
    }
  }
}
