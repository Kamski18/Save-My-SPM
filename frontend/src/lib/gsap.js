import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

// Central registration keeps ScrollTrigger available before the lazily loaded
// landing chunk arrives. Importing from this module also avoids registering the
// same plugin from several routes with different side effects.
gsap.registerPlugin(ScrollTrigger)

export { gsap, ScrollTrigger }
