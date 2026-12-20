// Camera targets are in model space. An interrupted flight always starts
// from the current pose. The lens pulls back for travel between buildings.
const tau=Math.PI*2
const clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const ease=n=>n*n*(3-2*n)
const shortest=a=>a-tau*Math.round(a/tau)
export function plantCamera(){
  let view,flight,goal=0,orbit=0,lift=0,speed=0,touched=false,door=0,elapsed=0,zoom=0
  function reset(still){
    if(view)fly(goal,still,true)
  }
  function fly(n,still=false,recenter=false){
    if(n===goal&&!recenter)return
    if(view){
      const across=goal!==0&&n!==0&&(goal-1)%4!==(n-1)%4
      flight={
        from:[...view],fromDoor:door,
        arc:across?1:0,u:0,seconds:across?1.065:n===0||goal===0?.892:.718,
      }
      if(still)flight=null
    }
    goal=n
    speed=orbit=lift=zoom=0
    touched=false
  }
  function drag(dx,dy){
    touched=true
    speed=0
    if(!goal)orbit+=dx
    else orbit=clamp(orbit+dx,goal>4?-.52:-.87,goal>4?.52:.87)
    lift=clamp(lift+dy,-.191,.441)
  }
  function glide(v,still=false){
    touched=false
    speed=still||goal?0:clamp(v,-3.4,3.4)
  }
  function scale(value){
    zoom=clamp(zoom+value,goal?-.32:-.17,goal? .34:.49)
    return goal>0&&zoom<=-.31
  }
  function frame(model,dt,still,pressure,action){
    const n=goal
    const next=model.view(n)
    if(!still){
      elapsed+=dt
      if(!touched&&Math.abs(speed)>.002){
        orbit+=speed*dt
        speed*=Math.exp(-4.72*dt)
      }
    }
    next[3]+=orbit
    next[4]=clamp(next[4]+lift,.05,1.19)
    next[5]*=Math.exp(-zoom)
    if(!n)next[5]*=1+Math.abs(Math.sin(orbit*2))*.064
    const dest=n===8?1:0
    if(flight&&!still){
      const f=flight
      f.u=clamp(f.u+dt/f.seconds,0,1)
      const progress=ease(f.u)
      const arch=4*progress*(1-progress)*f.arc
      next[3]=f.from[3]+shortest(next[3]-f.from[3])
      view=next.map((v,i)=>f.from[i]+(v-f.from[i])*progress)
      view[1]+=arch*.47
      view[4]+=arch*.229
      view[5]+=arch*Math.max(2.9,12.5-(f.from[5]+next[5])*.5)
      door=f.fromDoor+(dest-f.fromDoor)*ease(clamp(f.u*1.51-.05,0,1))
      if(f.u===1)flight=null
    }else{
      view=next
      door=dest
      flight=null
    }
    model.render(view,elapsed+2.75,goal,door,pressure,action)
  }
  return {reset,fly,drag,glide,scale,frame}
}
