import defaults from '../content/content.json'
import { DEMO_SUBMISSIONS, DEMO_USERS, SEED_ACTIVITY, ROLES } from '../admin/demo.js'
import { createDemoStore, DEMO_DB_KEY } from './demoStore.js'
export { DEMO_DB_KEY }

const storage = typeof localStorage !== 'undefined'
  ? localStorage
  : { getItem: () => null, setItem: () => {}, removeItem: () => {} }

export const demo = createDemoStore(storage, {
  defaults,
  submissions: DEMO_SUBMISSIONS,
  users: DEMO_USERS,
  activity: SEED_ACTIVITY,
  roles: ROLES,
})
