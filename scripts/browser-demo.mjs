// Clicks through the static demo: contact → inbox, hero edit, course price, media upload.
import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'

const base = process.env.DEMO_URL || 'http://127.0.0.1:4173'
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

const preview = spawn('npx', ['vite', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], {
  cwd: new URL('..', import.meta.url).pathname,
  stdio: 'inherit',
})

const browser = await chromium.launch({ headless: true })
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } })
page.setDefaultTimeout(20000)
const log = (m) => console.log('•', m)

try {
  await waitForServer(base + '/')
  await page.goto(base + '/#/', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /Demo mode — data resets/ }).click()
  await page.getByText('Demo mode — data resets').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('heading', { name: 'Beyond marketing.', exact: true }).waitFor()
  log('home + demo badge')
  await page.screenshot({ path: shots + '/01-home.png' })

  await page.goto(base + '/#/contact', { waitUntil: 'networkidle' })
  await page.locator('input[name=name]').fill('Test Visitor')
  await page.locator('input[name=email]').fill('visitor@example.com')
  await page.locator('textarea[name=message]').fill('Please plan our festive content.')
  await page.getByRole('button', { name: 'Send message' }).click()
  await page.getByText('admin inbox').waitFor()
  log('contact form saved')

  await page.goto(base + '/admin.html#/admin/login', { waitUntil: 'networkidle' })
  await page.getByText('demo-password').waitFor()
  await page.getByRole('button', { name: 'Sign in' }).click()
  await page.getByRole('heading', { name: /James/ }).waitFor()
  log('admin signed in')

  await page.goto(base + '/admin.html#/admin/submissions', { waitUntil: 'networkidle' })
  await page.getByText('Test Visitor').first().waitFor()
  log('submission is in the inbox')
  await page.screenshot({ path: shots + '/02-inbox.png' })

  await page.goto(base + '/admin.html#/admin/pages/home', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: /^Hero/ }).click()
  const headline = page.getByLabel('Headline')
  await headline.waitFor()
  await headline.fill('Cleared for takeoff.')
  await page.locator('button.a-publish').click()
  await page.locator('button.a-publish', { hasText: 'Published' }).waitFor()
  log('hero published')

  await page.goto(base + '/#/', { waitUntil: 'networkidle' })
  await page.getByRole('heading', { name: 'Cleared for takeoff.' }).waitFor()
  log('public hero updated')
  await page.screenshot({ path: shots + '/03-hero.png' })

  await page.goto(base + '/admin.html#/admin/academy/digital-marketing-starters-class', { waitUntil: 'networkidle' })
  await page.getByRole('tab', { name: 'Overview' }).click()
  const price = page.getByLabel('Price')
  await price.fill('GHS 999')
  await page.locator('button.a-publish').click()
  await page.locator('button.a-publish', { hasText: 'Published' }).waitFor()
  log('course price published')

  await page.goto(base + '/#/academy/digital-marketing-starters-class', { waitUntil: 'networkidle' })
  await page.getByText('GHS 999').first().waitFor()
  log('public course price updated')
  await page.screenshot({ path: shots + '/04-course.png' })

  await page.goto(base + '/admin.html#/admin/media', { waitUntil: 'networkidle' })
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64')
  writeFileSync('/tmp/marq-plane.png', png)
  await page.locator('input[type=file]').first().setInputFiles('/tmp/marq-plane.png')
  await page.getByText(/uploaded/i).first().waitFor()
  await page.getByText('marq-plane.webp').waitFor()
  log('media upload stored in the demo library')
  await page.screenshot({ path: shots + '/05-media.png' })

  console.log('browser demo: ok')
} catch (err) {
  await page.screenshot({ path: shots + '/fail.png' }).catch(() => {})
  console.error(err)
  process.exitCode = 1
} finally {
  await browser.close()
  preview.kill('SIGTERM')
}
