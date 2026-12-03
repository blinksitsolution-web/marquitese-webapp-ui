import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { createDemoStore, memoryStorage, DEMO_EMAIL, DEMO_PASSWORD } from '../src/api/demoStore.js'
import { addDays, nextOpenDate, weekdayIndex } from '../src/booking/schedule.js'
import { DEMO_SUBMISSIONS, DEMO_USERS, SEED_ACTIVITY, ROLES } from '../src/admin/demo.js'

const defaults = JSON.parse(readFileSync(new URL('../src/content/content.json', import.meta.url)))
const store = createDemoStore(memoryStorage(), {
  defaults,
  submissions: DEMO_SUBMISSIONS,
  users: DEMO_USERS,
  activity: SEED_ACTIVITY,
  roles: ROLES,
})

assert.equal(store.me(), null)
assert.throws(() => store.login(DEMO_EMAIL, 'wrong'), /not recognised/)
const user = store.login(DEMO_EMAIL, DEMO_PASSWORD)
assert.equal(user.role, 'Owner')
assert.equal(store.me().email, DEMO_EMAIL)

const before = store.listSubmissions().submissions.length
const created = store.createSubmission({
  type: 'contact', name: 'Ama Test', email: 'ama@example.com', interest: 'Digital Growth', message: 'Hello from the test',
})
assert.equal(created.submission.demo, false)
assert.equal(store.listSubmissions().submissions[0].email, 'ama@example.com')
assert.equal(store.listSubmissions().submissions.length, before + 1)
store.updateSubmission(created.submission.id, { status: 'Read' })
assert.equal(store.listSubmissions().submissions[0].status, 'Read')

const draft = store.readDraft()
draft.pages.home.hero.title = 'Beyond the test.'
store.saveDraft(draft)
assert.equal(store.readPublished().pages.home.hero.title, 'Beyond marketing.')
const published = store.publish()
assert.equal(published.content.pages.home.hero.title, 'Beyond the test.')
assert.equal(store.readPublished().pages.home.hero.title, 'Beyond the test.')

store.updateCourse('digital-marketing-starters-class', { price: 'GHS 999' })
assert.equal(store.getCourse('digital-marketing-starters-class').course.price, 'GHS 999')
assert.equal(store.getCourse('digital-marketing-starters-class', 'published').course.price, 'GHS 1,200')
store.publish()
assert.equal(store.readPublished().courses[0].price, 'GHS 999')

const uploaded = store.uploadMedia({ name: 'mark.webp', dataUrl: 'data:image/webp;base64,AA==', w: 12, h: 8, kb: 1 })
const withMedia = store.readDraft()
withMedia.media.unshift(uploaded.media)
store.saveDraft(withMedia)
assert.equal(store.readDraft().media[0].kind, 'Upload')
assert.ok(store.readDraft().media[0].src.startsWith('data:image/webp'))

const day = nextOpenDate()
const made = store.createBooking({
  service: 'social', date: day, time: '11:00', name: 'Test Visitor', email: 'visitor@example.com', phone: '+233 20 000 0099', message: 'Plan the month',
})
assert.equal(made.booking.status, 'pending')
assert.equal(store.listBookings().bookings[0].email, 'visitor@example.com')
assert.throws(() => store.createBooking({
  service: 'brand', date: day, time: '11:00', name: 'Other', email: 'o@example.com', phone: '1',
}), /already booked/)
assert.equal(store.availability(day).slots.find((s) => s.time === '11:00').available, false)
store.updateBooking(made.booking.id, { status: 'cancelled' })
assert.equal(store.availability(day).slots.find((s) => s.time === '11:00').available, true)
let sunday = day
while (weekdayIndex(sunday) !== 0) sunday = addDays(sunday, 1)
assert.throws(() => store.createBooking({
  service: 'social', date: sunday, time: '11:00', name: 'Test Visitor', email: 'visitor@example.com', phone: '1',
}), /closed/)
assert.throws(() => store.createBooking({
  service: 'social', date: '2020-01-06', time: '11:00', name: 'Test Visitor', email: 'visitor@example.com', phone: '1',
}), /passed/)
assert.throws(() => store.createBooking({
  service: 'social', date: day, time: '11:00', name: 'Test Visitor', email: 'visitor@example.com', phone: '1', message: 'x'.repeat(301),
}), /300/)

const reset = store.reset()
assert.equal(reset.content.pages.home.hero.title, 'Beyond marketing.')
assert.equal(store.me().email, DEMO_EMAIL)
assert.equal(store.readPublished().courses[0].price, 'GHS 1,200')
assert.equal(store.listBookings().bookings.some((b) => b.email === 'visitor@example.com'), false)

console.log('demo store: ok')
