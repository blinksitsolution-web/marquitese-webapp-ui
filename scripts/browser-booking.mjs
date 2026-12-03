// Desktop and mobile pass over the consultation booking flow.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'

const base = process.env.DEMO_URL || 'http://127.0.0.1:4174'
const shots = '/tmp/marqetise-shots'
mkdirSync(shots, { recursive: true })

function waitForServer(url) {
  const started = Date.now()
  return new Promise((resolve, reject) => {
    const tick = async () => {
      try {
        const res = await fetch(url)
        if (res.ok || res.status === 304) return resolve()
      } catch { /* retry */ }
      if (Date.now() - started > 20000) return reject(new Error('preview server did not start'))
      setTimeout(tick, 300)
    }
    tick()
  })
}

const preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', '4174', '--strictPort'], {
  cwd: new URL('..', import.meta.url).pathname,
  stdio: 'inherit',
})

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
page.setDefaultTimeout(20000)
const log = (m) => console.log('•', m)

try {
  await waitForServer(base + '/')
  await page.goto(base + '/#/', { waitUntil: 'domcontentloaded' })
  await page.locator('.nav-cta a', { hasText: 'Book a consultation' }).click()
  await page.getByRole('heading', { name: 'Book a consultation.', exact: true }).waitFor()
  if (!page.url().includes('#/book')) throw new Error('nav CTA did not open /book: ' + page.url())
  log('nav CTA opens /book')

  await page.goto(base + '/#/services', { waitUntil: 'domcontentloaded' })
  const serviceLink = page.locator('a', { hasText: 'Talk to us about this' }).first()
  const href = await serviceLink.getAttribute('href')
  if (!href || !href.includes('/book?service=')) throw new Error('service CTA href ' + href)
  log('service CTA points at booking')

  await page.goto(base + '/#/contact', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Send message' }).waitFor()
  log('contact form still there')

  await page.goto(base + '/#/book', { waitUntil: 'domcontentloaded' })
  await page.locator('.book-services button').first().click()
  const day = page.locator('.bk-day:not([disabled])').first()
  await day.waitFor()
  const dayLabel = await day.getAttribute('aria-label')
  await day.click()
  const slot = page.locator('.book-times button:not([disabled])').first()
  await slot.waitFor()
  const slotText = (await slot.innerText()).trim()
  await slot.click()
  await page.locator('input[name=name]').fill('Test Visitor')
  await page.locator('input[name=email]').fill('visitor@example.com')
  await page.locator('input[name=phone]').fill('+233 20 000 0199')
  await page.locator('textarea[name=message]').fill('Please look at our content plan.')
  await page.getByRole('button', { name: 'Review' }).click()
  await page.getByRole('button', { name: 'Confirm booking' }).click()
  await page.getByRole('heading', { name: 'Request received' }).waitFor()
  await page.getByText('Test Visitor').waitFor()
  log('booking confirmed on the public page')
  await page.screenshot({ path: shots + '/06-booked-desktop.png' })

  await page.goto(base + '/admin.html#/admin/login', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { name: /James/ }).waitFor()
  await page.goto(base + '/admin.html#/admin/bookings', { waitUntil: 'domcontentloaded' })
  await page.getByText('Test Visitor').first().waitFor()
  await page.locator('select[aria-label="Status for Test Visitor"]').selectOption('confirmed')
  await page.getByText(/Marked confirmed/i).waitFor()
  log('admin shows the booking and confirms it')
  await page.screenshot({ path: shots + '/07-admin-bookings.png' })

  await page.goto(base + '/#/book', { waitUntil: 'domcontentloaded' })
  await page.locator('.book-services button').first().click()
  await page.locator(`.bk-day[aria-label="${dayLabel}"]`).click()
  const taken = page.locator('.book-times button', { hasText: slotText }).first()
  await taken.waitFor()
  if (await taken.isEnabled()) throw new Error('booked slot is still enabled: ' + slotText)
  log('taken slot is disabled')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '/#/', { waitUntil: 'domcontentloaded' })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.locator('.mnav-foot a', { hasText: 'Book a consultation' }).click()
  await page.getByRole('heading', { name: 'Book a consultation.', exact: true }).waitFor()
  const card = await page.locator('.book-card').boundingBox()
  if (!card || card.width > 390) throw new Error('booking card overflows mobile: ' + (card && card.width))
  await page.locator('.book-services button').first().click()
  await page.locator('.bk-cal').waitFor()
  const cal = await page.locator('.bk-cal').boundingBox()
  if (!cal || cal.x < 0 || cal.x + cal.width > 400) throw new Error('calendar overflows mobile')
  log('mobile menu and calendar fit')
  await page.screenshot({ path: shots + '/08-book-mobile.png' })

  console.log('browser booking: ok')
} catch (err) {
  await page.screenshot({ path: shots + '/booking-fail.png' }).catch(() => {})
  console.error(err)
  process.exitCode = 1
} finally {
  await browser.close()
  preview.kill('SIGTERM')
}
