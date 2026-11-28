/* Quantum Motion: one import for the whole animation library.
 *   import { Reveal, Stagger, Presence, AnimatedNumber, Loader, animateClass } from '../motion'
 * Importing this module installs the motion stylesheet and the generated preset classes once. */
import './motion.css'
import './polish.css'
import { installMotionPresets } from './presets'

installMotionPresets()

export * from './core'
export * from './presets'
export * from './components'
