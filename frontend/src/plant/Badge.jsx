import { useId } from 'react'

// Optical centres in the source exposures. These tiny enamel nameplates
// use the same drawing as the printed case label and the TEC letterhead.
const isolator=[[298,174,53,56]]
const lorry=[[1261,271,55,56],[182,210,52,53,true]]
const points={
  overview:[[1105,315,16.8,18],[295,709,11.6,13.6]],
  pressure:[[1309,190,26.3,26.5]],
  pump:[[1226,166,61,62]],
  cutaway:[[1228,317,28,28]],
  bare:lorry,clamp:lorry,detached:lorry,
  lock:isolator,free:isolator,turned:isolator
}

export default function Badge({photo}){
  const id=useId()
  if(!points[photo])return null
  return <svg className="cast-marks" viewBox="0 0 1536 1024" aria-hidden="true">
    <defs>
      <linearGradient id={id+'trim'} x1="0" y1="0" x2=".23" y2="1">
        <stop stopColor="#ffeaab"/><stop offset=".16" stopColor="#ae7742"/>
        <stop offset=".72" stopColor="#493425"/><stop offset=".94" stopColor="#ce935a"/><stop offset="1" stopColor="#7c5d40"/>
      </linearGradient>
      <linearGradient id={id+'ceramic'} x1="0" y1="0" x2=".68" y2="1">
        <stop stopColor="#fffef3"/><stop offset=".52" stopColor="#ffeece"/><stop offset="1" stopColor="#cfb698"/>
      </linearGradient>
    </defs>
    {points[photo].map(([x,y,w,h,soft])=>
      <g key={x} style={soft?{filter:'blur(4px)'}:undefined} transform={'translate('+x+' '+y+') scale('+(w/50)+' '+(h/50)+')'}>
        <circle r="52" cy="1.3" fill="#211813"/>
        <circle r="50" fill={'url(#'+id+'trim)'}/>
        <circle cy="-.75" r="46.7" fill="#492e1e"/>
        <circle cy=".6" r="44.7" fill={'url(#'+id+'ceramic)'}/>
        <image href="/tec-ink.svg" x="-24.5" y="-32" width="49" height="64.5" style={{mixBlendMode:'multiply'}}/>
        <ellipse cx="-11" cy="-39" rx="12" ry="1.8" transform="rotate(-9)" fill="#fff8"/>
      </g>
    )}
  </svg>
}
