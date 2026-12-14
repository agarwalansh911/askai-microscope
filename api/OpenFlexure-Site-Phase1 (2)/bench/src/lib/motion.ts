import {useReducedMotion} from 'motion/react'
import {useSettings} from '../stores/settings'
export const spring={stiffness:260,damping:22}
export function useStill(){
 const system=useReducedMotion()
 const {reduce,low}=useSettings()
 return !!system||reduce||low
}
