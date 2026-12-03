export { DEMO_EMAIL, DEMO_PASSWORD } from './demoStore.js'

/** Build-time switch. Anything other than "production" is the static demo. */
export function isDemoMode() {
  return import.meta.env.VITE_DATA_DRIVER !== 'production'
}
