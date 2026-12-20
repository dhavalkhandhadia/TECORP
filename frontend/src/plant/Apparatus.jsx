import Tanker from './Tanker'
import Pressure from './Pressure'
import Isolator from './Isolator'
import Pump from './Pump'

const parts=[Pressure,Isolator,Tanker,Pump]

export default function Apparatus({area,...props}){
  const Part=parts[area]
  return <Part {...props}/>
}
