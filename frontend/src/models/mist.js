import { AdditiveBlending, Group, Mesh, ShaderMaterial, SphereGeometry } from 'three'

// Each puff is a sphere, with optical depth fading towards its silhouette.
// Small orbital offsets and a cross-draft break up the plume as it rises.
export function exhaust(parent,x,y,z) {
  const cloud=new Group()
  cloud.position.set(x,y,z)
  parent.add(cloud)
  const geometry=new SphereGeometry(1,16,12)
  const material=new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,
    uniforms:{weight:{value:0}},
    vertexShader:'varying float density;void main(){vec3 n=normalize(normalMatrix*normal);density=max(0.,n.z);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform float weight;varying float density;void main(){gl_FragColor=vec4(.72,.77,.81,weight*pow(density,2.7));}',
  })
  const particles=Array.from({length:7},()=>{
    const mesh=new Mesh(geometry,material.clone())
    cloud.add(mesh)
    return mesh
  })
  return {
    update(t) {
      particles.forEach((m,i)=>{
        const u=(i/particles.length+t*.255)%1
        const r=.14+.362*u
        m.position.set(.061*Math.sin(t*1.2+i*2.31)+.876*u*u,1.506*u,.125*Math.sin(1.37*i+t))
        m.scale.set(r,r*(1.1+u*.49),r)
        m.material.uniforms.weight.value=.134*Math.sin(Math.PI*u)*(1-u*.633)
      })
    },
    dispose(){
      geometry.dispose()
      material.dispose()
      particles.forEach(m=>m.material.dispose())
      cloud.removeFromParent()
    }
  }
}
