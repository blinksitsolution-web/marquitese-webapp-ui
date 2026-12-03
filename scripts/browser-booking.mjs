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

function boxesOverlap(a, b) {
  if (!a || !b) return false
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y
}

async function assertBadgeClear(page, selector, label) {
  const badge = await page.locator('.demo-badge').boundingBox()
  const nodes = page.locator(selector)
  const count = await nodes.count()
  for (let i = 0; i < count; i++) {
    const box = await nodes.nth(i).boundingBox()
    if (box && boxesOverlap(box, badge)) {
      const text = (await nodes.nth(i).innerText().catch(() => '')).replace(/\s+/g, ' ').trim().slice(0, 60)
      throw new Error(`${label}: demo badge overlaps “${text || selector}”`)
    }
  }
}

async function assertSolidHeader(page) {
  await page.evaluate(() => {
    const title = document.querySelector('.hero-title, .phero-title')
    const y = title ? title.getBoundingClientRect().top + window.scrollY - 36 : 280
    window.scrollTo(0, Math.max(0, y))
  })
  await page.waitForFunction(() => document.querySelector('header.nav')?.classList.contains('is-solid'))
  const bg = await page.locator('header.nav').evaluate((el) => getComputedStyle(el).backgroundColor)
  if (!/^rgba?\(246,\s*248,\s*253(?:,\s*1)?\)$/.test(bg)) throw new Error('header background is not solid: ' + bg)
  const cover = await page.evaluate(() => {
    const nav = document.querySelector('header.nav')?.getBoundingClientRect()
    const title = document.querySelector('.hero-title, .phero-title')
    if (!nav || !title) return { ok: true }
    const t = title.getBoundingClientRect()
    if (t.bottom < nav.top + 4 || t.top > nav.bottom - 4) return { ok: true }
    const x = Math.min(Math.max(t.left + 30, 12), window.innerWidth - 12)
    const y = Math.min(nav.bottom - 6, Math.max(t.top + 8, nav.top + 8))
    const hit = document.elementFromPoint(x, y)
    return { ok: !!(hit && hit.closest('header.nav')), tag: hit?.tagName || '', cls: String(hit?.className || ''), x, y }
  })
  if (!cover.ok) throw new Error('hero text shows through the header: ' + JSON.stringify(cover))
}

async function waitForActionsClear(page) {
  await page.waitForFunction(() => {
    const el = document.querySelector('#book-actions')
    const badge = document.querySelector('.demo-badge')
    if (!el || !badge) return false
    const a = el.getBoundingClientRect()
    const b = badge.getBoundingClientRect()
    const overlap = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
    return !overlap && a.top >= 72 && a.bottom <= window.innerHeight - 8
  })
}

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } })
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
  await page.getByRole('heading', { name: 'Which service?' }).waitFor()
  await page.evaluate(() => document.fonts.ready)
  const cardBox = await page.locator('.book-card').boundingBox()
  if (!cardBox || cardBox.y >= 860) throw new Error('booking form starts below the fold at 1440x900: ' + JSON.stringify(cardBox))
  await assertBadgeClear(page, '.book-svc', 'desktop services')
  log('compact hero keeps the form above the fold')
  await page.locator('.book-services button').first().click()
  const day = page.locator('.bk-day:not([disabled])').first()
  await day.waitFor()
  await page.waitForFunction(() => {
    const cal = document.querySelector('.bk-cal')
    if (!cal) return false
    const r = cal.getBoundingClientRect()
    return r.top >= 72 && r.top < window.innerHeight * 0.72
  })
  const dayLabel = await day.getAttribute('aria-label')
  await day.click()
  const when = page.locator('.book-when')
  const slotNote = page.locator('.book-lead', { hasText: 'Times are' })
  await when.waitFor()
  const whenBox = await when.boundingBox()
  const noteBox = await slotNote.boundingBox()
  const whenText = (await when.innerText()).trim()
  const noteText = (await slotNote.innerText()).trim()
  if (!whenBox || !noteBox || noteBox.y < whenBox.y + whenBox.height - 1) throw new Error('date and slot note are not on separate lines')
  if (whenText.includes('Times are') || noteText.includes(whenText)) throw new Error('time-step copy still runs together: ' + whenText + ' / ' + noteText)
  log('date heading and slot note are separate')
  await page.screenshot({ path: shots + '/05-time-desktop.png' })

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
  await page.locator('#book-actions').waitFor()
  await waitForActionsClear(page)
  await assertBadgeClear(page, '#book-actions a, #book-actions button', 'desktop success')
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

  const routes = ['/#/', '/#/about', '/#/services', '/#/academy', '/#/academy/digital-marketing-starters-class', '/#/cybersecurity', '/#/contact', '/#/book']
  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded' })
    await page.locator('header.nav').waitFor()
    await page.evaluate(() => window.scrollTo(0, 0))
    await assertBadgeClear(page, '.hero-scroll, .hero-btns a, .book-svc, .cta-btns a', route + ' top')
    await assertSolidHeader(page)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await assertBadgeClear(page, 'footer a, .cta-btns a, .hero-btns a, .form button[type=submit], .book-svc', route + ' bottom')
  }
  log('solid header and badge clearance on every public page')

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + '/#/book', { waitUntil: 'domcontentloaded' })
  await page.getByRole('heading', { name: 'Which service?' }).waitFor()
  await assertBadgeClear(page, '.book-svc', 'mobile services')
  const mobileCard = await page.locator('.book-card').boundingBox()
  if (!mobileCard || mobileCard.y >= 800) throw new Error('booking form starts below the fold at 390px: ' + JSON.stringify(mobileCard))
  log('mobile booking form and first service card clear the badge')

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

  await page.locator('.bk-day:not([disabled])').nth(1).click()
  await page.locator('.book-times button:not([disabled])').first().click()
  await page.locator('input[name=name]').fill('Mobile Visitor')
  await page.locator('input[name=email]').fill('mobile@example.com')
  await page.locator('input[name=phone]').fill('+233 20 000 0188')
  await page.getByRole('button', { name: 'Review' }).click()
  await page.getByRole('button', { name: 'Confirm booking' }).click()
  await page.getByRole('heading', { name: 'Request received' }).waitFor()
  await waitForActionsClear(page)
  await assertBadgeClear(page, '#book-actions a, #book-actions button', 'mobile success')
  const again = await page.getByRole('button', { name: 'Book another' }).boundingBox()
  if (!again || again.y < 72 || again.y + again.height > 820) throw new Error('Book another is not fully in view: ' + JSON.stringify(again))
  log('mobile success actions clear the badge')
  await page.screenshot({ path: shots + '/09-booked-mobile.png' })

  for (const route of routes) {
    await page.goto(base + route, { waitUntil: 'domcontentloaded' })
    await page.locator('header.nav').waitFor()
    await assertSolidHeader(page)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await assertBadgeClear(page, 'footer a, .cta-btns a, .form button[type=submit], .book-svc, .hero-btns a', route + ' mobile bottom')
    await page.evaluate(() => window.scrollTo(0, 0))
    await assertBadgeClear(page, '.hero-btns a, .hero-scroll, .book-svc, .cta-btns a', route + ' mobile top')
  }

  console.log('browser booking: ok')
} catch (err) {
  await page.screenshot({ path: shots + '/booking-fail.png' }).catch(() => {})
  console.error(err)
  process.exitCode = 1
} finally {
  await browser.close()
  preview.kill('SIGTERM')
}
