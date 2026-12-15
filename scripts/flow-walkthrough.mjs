/* global document, window */
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { chromium } from 'playwright-core'

const ROOT = process.cwd()
const args = Object.fromEntries(
  process.argv.slice(2).map(arg => {
    const [k, v = 'true'] = arg.replace(/^--/, '').split('=')
    return [k, v]
  }),
)

const MODE = args.mode === 'reel' ? 'reel' : 'test'
const LANG = args.lang === 'ar' ? 'ar' : 'en'
const BASE_URL = args.url || 'http://127.0.0.1:4173/'
const PAUSE_MS = Number(args.pause ?? (MODE === 'reel' ? 950 : 120))
const WIDTH = Number(args.width ?? 390)
const HEIGHT = Number(args.height ?? 844)
const RECORD = args.record !== 'false'
const MP4 = args.mp4 !== 'false'
const VIDEO_DIR = path.resolve(args['video-dir'] || 'test-results/walkthrough-tmp')
const VIDEO_OUT = args['video-out']
  ? path.resolve(args['video-out'])
  : path.resolve('test-results', MODE === 'reel' ? `district1-reel-${LANG}.webm` : `district1-flows-${LANG}.webm`)

const DEMO_PHONE = '501234567'
const DEMO_CODE = '482901'
const DEMO_NAME = 'Muatasim Ahmed'

// Validate full-test route coverage against src/navigation/routes.ts so routes never drift.
function loadRegistryRoutes() {
  const src = fs.readFileSync(path.join(ROOT, 'src/navigation/routes.ts'), 'utf8')
  const items = []
  const re = /\br\(\s*'([^']+)'\s*,\s*(\d+|null)/g
  for (const m of src.matchAll(re)) {
    items.push({ route: m[1], screen: m[2] === 'null' ? null : Number(m[2]) })
  }
  return items
}

// Ordered full-coverage walkthrough across all 57+ routes with live onboarding,
// active booking checkout, and membership activation.
const TEST_FLOWS = [
  // Onboarding + real OTP sign-in (01-09)
  { route: 'splash' },
  { route: 'language' },
  { route: 'your-arena' },
  { route: 'book-play-repeat' },
  { route: 'every-game-connects' },
  { route: 'sign-in', setup: 'fillPhone' },
  { route: 'verification', setup: 'fillOtp' },
  { route: 'profile', setup: 'createAccount' },
  { route: 'welcome', setup: 'enterApp' },
  // Discover (10-14)
  { route: 'home' },
  { route: 'sports' },
  { route: 'football' },
  { route: 'padel' },
  { route: 'badminton' },
  // Booking + create real padel checkout draft (15-22)
  { route: 'padel-day', setup: 'selectPadelSlot' },
  { route: 'padel-week' },
  { route: 'padel-list' },
  { route: 'booking-calendar' },
  { route: 'badminton-day' },
  { route: 'football-pitch' },
  { route: 'repeat-weekly' },
  { route: 'review-weekly' },
  // Checkout with real draft -> complete live payment -> documents (23-31)
  { route: 'booking-review', setup: 'continueToPayment' },
  { route: 'guest-details' },
  { route: 'payment-method' },
  { route: 'payment-processing' },
  { route: 'payment-failed' },
  { route: 'reservation-expired' },
  { route: 'booking-confirmed', via: 'completeBookingPayment' },
  { route: 'entry-pass' },
  { route: 'invoice' },
  // My Games (32-38)
  { route: 'my-games' },
  { route: 'booking-details' },
  { route: 'reschedule-booking' },
  { route: 'review-changes' },
  { route: 'booking-rescheduled' },
  { route: 'review-cancellation' },
  { route: 'booking-cancelled' },
  // Membership + real Arena Pro activation (39-47)
  { route: 'membership-discover' },
  { route: 'membership-plan' },
  { route: 'membership-checkout', setup: 'activateMembership' },
  { route: 'membership-activated' },
  { route: 'membership' },
  { route: 'membership-card' },
  { route: 'membership-usage' },
  { route: 'membership-renew' },
  { route: 'membership-invoice' },
  // Account (48-57)
  { route: 'my-profile' },
  { route: 'edit-profile' },
  { route: 'change-number' },
  { route: 'notifications' },
  { route: 'notification-settings' },
  { route: 'payments' },
  { route: 'language-settings' },
  { route: 'privacy' },
  { route: 'about' },
  { route: 'help' },
]

// Curated showcase reel (~30 beats) driving real taps, touch ripples, Series/Reschedule flows, and EN->AR finale.
const REEL_FLOWS = [
  { route: 'splash', pause: 1150 },
  { route: 'your-arena', pause: 850 },
  { route: 'book-play-repeat', pause: 800, via: 'clickOnboardingNext' },
  { route: 'every-game-connects', pause: 800, via: 'clickOnboardingNext' },
  { route: 'sign-in', pause: 100, setup: 'completeSignInQuietly', hideFromSummary: true },
  { route: 'home', pause: 700, action: 'scrollPeek' },
  { route: 'sports', pause: 850, via: 'clickNavSports' },
  { route: 'football', pause: 850, via: 'clickSportFootball' },
  { route: 'football-pitch', pause: 600, via: 'clickAvailabilityCta', action: 'togglePitchFormat' },
  { route: 'padel', pause: 850 },
  { route: 'padel-day', pause: 550, via: 'clickAvailabilityCta', action: 'padelShowcase' },
  { route: 'padel-week', pause: 800, via: 'clickWeekTab' },
  { route: 'booking-calendar', pause: 850, via: 'clickCalendarLink', action: 'closeCalendarSheet' },
  { route: 'repeat-weekly', pause: 800, via: 'clickRepeatWeekly' },
  { route: 'review-weekly', pause: 850, via: 'clickRepeatReview', action: 'scrollPeek' },
  { route: 'padel-day', pause: 200, setup: 'selectPadelSlot', hideFromSummary: true },
  { route: 'booking-review', pause: 800, via: 'clickScheduleContinue' },
  { route: 'payment-method', pause: 850, via: 'clickReviewContinue' },
  { route: 'payment-processing', pause: 1050, via: 'clickPayNowOnly' },
  { route: 'booking-confirmed', pause: 1450, waitForHashOnly: true, action: 'tapShareUtility' },
  { route: 'entry-pass', pause: 1350, via: 'clickEntryPass' },
  { route: 'invoice', pause: 800, action: 'scrollPeek' },
  { route: 'badminton-day', pause: 900 },
  { route: 'my-games', pause: 650, via: 'clickNavGames', action: 'switchGamesTabs' },
  { route: 'booking-details', pause: 850, via: 'clickFirstBooking' },
  { route: 'reschedule-booking', pause: 850, via: 'clickRescheduleBtn', action: 'pickRescheduleSlot' },
  { route: 'booking-rescheduled', pause: 1150, via: 'confirmRescheduleFlow' },
  { route: 'membership-checkout', pause: 100, setup: 'activateMembershipOnly', hideFromSummary: true },
  { route: 'membership-activated', pause: 1300, waitForHashOnly: true },
  { route: 'membership', pause: 900, via: 'clickNavMembership' },
  { route: 'membership-card', pause: 1300, via: 'clickMembershipCard' },
  { route: 'my-profile', pause: 800, via: 'clickNavProfile', action: 'scrollPeek' },
  { route: 'notifications', pause: 750, via: 'clickNotificationsRow', action: 'switchNotificationTabs' },
  { route: 'language-settings', pause: 750, action: 'switchToArabicRtl' },
  { route: 'home', pause: 1300, via: 'clickNavHome', allowLangFlip: true },
]

const registry = loadRegistryRoutes()
const registryMap = new Map(registry.map(item => [item.route, item.screen]))
const testSet = new Set(TEST_FLOWS.map(f => f.route))
const missingFromTest = registry.filter(r => !testSet.has(r.route)).map(r => r.route)
if (missingFromTest.length) {
  throw new Error(`TEST_FLOWS is missing routes from src/navigation/routes.ts: ${missingFromTest.join(', ')}`)
}

async function isReachable(url) {
  try {
    const res = await fetch(url, { method: 'HEAD' })
    return res.ok
  } catch {
    return false
  }
}

async function ensureServer(url) {
  if (await isReachable(url)) return null
  const parsed = new URL(url)
  const port = parsed.port || '4173'
  const host = parsed.hostname || '127.0.0.1'
  const usePreview = fs.existsSync(path.join(ROOT, 'dist/index.html'))
  const viteBin = path.join(ROOT, 'node_modules/vite/bin/vite.js')
  const cmdArgs = usePreview
    ? [viteBin, 'preview', '--host', host, '--port', port, '--strictPort']
    : [viteBin, '--host', host, '--port', port, '--strictPort']

  const child = spawn(process.execPath, cmdArgs, { cwd: ROOT, stdio: 'ignore' })
  const deadline = Date.now() + 20000
  while (Date.now() < deadline) {
    if (await isReachable(url)) return child
    await new Promise(r => setTimeout(r, 250))
  }
  child.kill()
  throw new Error(`Timed out waiting for local server at ${url}`)
}

async function installTapRipple(page) {
  await page.evaluate(() => {
    if (window.__d1RippleInstalled) return
    window.__d1RippleInstalled = true
    const style = document.createElement('style')
    style.textContent = `
      @keyframes d1-reel-ripple {
        0% { opacity: 0.95; transform: translate(-50%, -50%) scale(0.45); }
        100% { opacity: 0; transform: translate(-50%, -50%) scale(1.45); }
      }
      .d1-reel-tap {
        position: fixed;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        border: 2px solid #c5ff41;
        background: #c5ff4133;
        pointer-events: none;
        z-index: 999999;
        animation: d1-reel-ripple 420ms cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
      }
    `
    document.head.appendChild(style)
    window.__d1Tap = (x, y) => {
      const dot = document.createElement('span')
      dot.className = 'd1-reel-tap'
      dot.style.left = `${x}px`
      dot.style.top = `${y}px`
      document.body.appendChild(dot)
      setTimeout(() => dot.remove(), 450)
    }
  })
}

async function tapLocator(page, locator) {
  if (MODE === 'reel') {
    const box = await locator.boundingBox().catch(() => null)
    if (box) {
      await installTapRipple(page)
      await page.evaluate(({ x, y }) => window.__d1Tap?.(x, y), {
        x: box.x + box.width / 2,
        y: box.y + box.height / 2,
      })
      await page.waitForTimeout(90)
    }
  }
  await locator.click().catch(() => {})
}

async function setHash(page, route) {
  await page.evaluate(r => {
    window.location.hash = `#${r}`
  }, route)
}

async function waitForRoute(page, route, timeout = 3500) {
  await page
    .waitForFunction(r => window.location.hash === `#${r}`, route, { timeout })
    .catch(async () => {
      await setHash(page, route)
    })
}

async function waitForRender(page) {
  await page
    .waitForFunction(() => (document.getElementById('root')?.innerText?.trim().length ?? 0) > 0, null, {
      timeout: 5000,
    })
    .catch(() => {})
}

async function clickOrFallback(page, locator, targetRoute, timeout = 3500) {
  if ((await locator.count()) > 0 && (await locator.isVisible().catch(() => false))) {
    await tapLocator(page, locator)
    await waitForRoute(page, targetRoute, timeout)
    return
  }
  await setHash(page, targetRoute)
}

async function navigateVia(page, step) {
  const { route, via, waitForHashOnly } = step
  if (waitForHashOnly) {
    await waitForRoute(page, route, 7000)
    return
  }
  if (!via) {
    await setHash(page, route)
    return
  }
  if (via === 'clickOnboardingNext') {
    await clickOrFallback(page, page.locator('.page footer.actions button.primary').first(), route)
  } else if (via === 'clickNavHome') {
    await clickOrFallback(page, page.locator('nav button, nav a').first(), route)
  } else if (via === 'clickNavSports') {
    await clickOrFallback(page, page.locator('nav button, nav a').filter({ hasText: /Sports/i }).first(), route)
  } else if (via === 'clickNavGames') {
    await clickOrFallback(page, page.locator('nav button, nav a').filter({ hasText: /Games/i }).first(), route)
  } else if (via === 'clickNavMembership') {
    await clickOrFallback(page, page.locator('nav button, nav a').filter({ hasText: /Member/i }).first(), route)
  } else if (via === 'clickNavProfile') {
    await clickOrFallback(page, page.locator('nav button, nav a').filter({ hasText: /Profile/i }).first(), route)
  } else if (via === 'clickSportFootball') {
    await clickOrFallback(page, page.locator('button, a').filter({ hasText: /Football/i }).first(), route)
  } else if (via === 'clickAvailabilityCta') {
    await clickOrFallback(page, page.locator('.availability-bar button.primary').first(), route)
  } else if (via === 'clickWeekTab') {
    await clickOrFallback(page, page.locator('.view-tabs [role="tab"]').nth(1), route)
  } else if (via === 'clickCalendarLink') {
    await clickOrFallback(page, page.locator('button.calendar-link').first(), route)
  } else if (via === 'clickRepeatWeekly') {
    await clickOrFallback(page, page.locator('.repeat-banner, button:has-text("Repeat")').first(), route)
  } else if (via === 'clickRepeatReview') {
    await clickOrFallback(page, page.locator('.schedule-bar button.primary, footer button.primary').first(), route)
  } else if (via === 'clickScheduleContinue') {
    await clickOrFallback(page, page.locator('.schedule-bar button.primary').first(), route)
  } else if (via === 'clickReviewContinue') {
    const consent = page.locator('#booking-consent')
    if ((await consent.count()) > 0 && !(await consent.isChecked())) await consent.check()
    await clickOrFallback(page, page.locator('.checkout-bar button.primary').first(), route)
  } else if (via === 'clickPayNowOnly') {
    await clickOrFallback(page, page.locator('.checkout-bar button.primary').first(), 'payment-processing', 3000)
  } else if (via === 'completeBookingPayment') {
    await setHash(page, 'payment-method')
    await waitForRender(page)
    await clickOrFallback(page, page.locator('.checkout-bar button.primary').first(), route, 7000)
  } else if (via === 'clickEntryPass') {
    await clickOrFallback(page, page.locator('button').filter({ hasText: /Entry Pass/i }).first(), route)
  } else if (via === 'clickFirstBooking') {
    await clickOrFallback(page, page.locator('.games-card button, button:has-text("Details")').first(), route)
  } else if (via === 'clickRescheduleBtn') {
    await clickOrFallback(page, page.locator('.games-manage button.button').first(), route)
  } else if (via === 'confirmRescheduleFlow') {
    await clickOrFallback(page, page.locator('.games-bar button.primary').first(), 'review-changes')
    await waitForRender(page)
    await page.waitForTimeout(750)
    await clickOrFallback(page, page.locator('.games-bar button.primary').first(), route)
  } else if (via === 'clickMembershipCard') {
    await clickOrFallback(page, page.locator('.ms-quick, .ms-cta.sm').first(), route)
  } else if (via === 'clickNotificationsRow') {
    await clickOrFallback(page, page.locator('button').filter({ hasText: /Notifications/i }).first(), route)
  } else {
    await setHash(page, route)
  }
}

async function smoothScroll(page, y, steps = 12) {
  await page.evaluate(
    async ({ targetY, count }) => {
      const start = window.scrollY
      for (let i = 1; i <= count; i++) {
        window.scrollTo(0, start + ((targetY - start) * i) / count)
        await new Promise(r => setTimeout(r, 25))
      }
    },
    { targetY: y, count: steps },
  )
}

async function runSetup(page, setup) {
  if (!setup) return
  if (setup === 'fillPhone' || setup === 'completeSignInQuietly') {
    await page.locator('#mobile').fill(DEMO_PHONE)
    await page.locator('form.page button[type="submit"]').click()
    await page.waitForSelector('#otp', { timeout: 3000 })
  }
  if (setup === 'fillOtp' || setup === 'completeSignInQuietly') {
    await page.locator('#otp').fill(DEMO_CODE)
    await page.locator('form.page button[type="submit"]').click()
    await page.waitForSelector('#name', { timeout: 3000 })
  }
  if (setup === 'createAccount' || setup === 'completeSignInQuietly') {
    await page.locator('#name').fill(DEMO_NAME)
    await page.locator('#consent').check()
    await page.locator('form.page button[type="submit"]').click()
    await page.waitForSelector('.welcome-content', { timeout: 3000 })
  }
  if (setup === 'enterApp' || setup === 'completeSignInQuietly') {
    await page.locator('.page.welcome button.primary').click()
    await page.waitForSelector('.home-hero, nav', { timeout: 3000 }).catch(() => {})
  }
  if (setup === 'selectPadelSlot') {
    const openSlot = page.locator('.slot-chip:not(:disabled), button.slot:not(:disabled)').first()
    if ((await openSlot.count()) > 0) {
      await tapLocator(page, openSlot)
      await page.waitForTimeout(120)
    }
  }
  if (setup === 'continueToPayment') {
    const consent = page.locator('#booking-consent')
    if ((await consent.count()) > 0 && !(await consent.isChecked())) await consent.check()
  }
  if (setup === 'activateMembership' || setup === 'activateMembershipOnly') {
    const cta = page.locator('button.primary, button.ds-btn.primary').last()
    if ((await cta.count()) > 0 && (await cta.isEnabled())) {
      await cta.click().catch(() => {})
      if (setup === 'activateMembership') await page.waitForTimeout(200)
    }
  }
}

async function runReelAction(page, action) {
  if (!action) return
  if (action === 'scrollPeek') {
    await smoothScroll(page, 280)
    await page.waitForTimeout(360)
    await smoothScroll(page, 0)
    await page.waitForTimeout(200)
  } else if (action === 'togglePitchFormat') {
    const sevenBtn = page.getByRole('button', { name: /7-a-side/i }).first()
    if ((await sevenBtn.count()) > 0) {
      await tapLocator(page, sevenBtn)
      await page.waitForTimeout(550)
    }
  } else if (action === 'padelShowcase') {
    const court2 = page.locator('button', { hasText: /Court 02/i }).first()
    if ((await court2.count()) > 0) {
      await tapLocator(page, court2)
      await page.waitForTimeout(450)
    }
    const openSlot = page.locator('.slot-chip:not(:disabled), button.slot:not(:disabled)').first()
    if ((await openSlot.count()) > 0) {
      await tapLocator(page, openSlot)
      await page.waitForTimeout(400)
    }
  } else if (action === 'closeCalendarSheet') {
    const closeBtn = page.locator('.calendar-sheet button.icon-button, dialog button[aria-label]').first()
    if ((await closeBtn.count()) > 0) {
      await tapLocator(page, closeBtn)
      await waitForRoute(page, 'padel-day', 2000)
    }
  } else if (action === 'tapShareUtility') {
    const shareBtn = page.locator('.checkout-utilities button').nth(1)
    if ((await shareBtn.count()) > 0) {
      await tapLocator(page, shareBtn)
      await page.waitForTimeout(450)
    }
  } else if (action === 'switchGamesTabs') {
    const pastTab = page.locator('.games-tabs [role="tab"]').nth(1)
    const upcomingTab = page.locator('.games-tabs [role="tab"]').first()
    if ((await pastTab.count()) > 0) {
      await tapLocator(page, pastTab)
      await page.waitForTimeout(450)
      await tapLocator(page, upcomingTab)
      await page.waitForTimeout(350)
    }
  } else if (action === 'pickRescheduleSlot') {
    const openSlot = page.locator('.slot-chip:not(:disabled), button.slot:not(:disabled)').first()
    if ((await openSlot.count()) > 0) {
      await tapLocator(page, openSlot)
      await page.waitForTimeout(400)
    }
  } else if (action === 'switchNotificationTabs') {
    const bookingsTab = page.locator('[role="tablist"] [role="tab"]').nth(1)
    const allTab = page.locator('[role="tablist"] [role="tab"]').first()
    if ((await bookingsTab.count()) > 0) {
      await tapLocator(page, bookingsTab)
      await page.waitForTimeout(420)
      await tapLocator(page, allTab)
      await page.waitForTimeout(320)
    }
    await smoothScroll(page, 240)
    await page.waitForTimeout(320)
    await smoothScroll(page, 0)
  } else if (action === 'switchToArabicRtl') {
    const arOption = page.locator('button', { hasText: /العربية/i }).first()
    if ((await arOption.count()) > 0) {
      await tapLocator(page, arOption)
      await page.waitForTimeout(250)
      const saveBtn = page.locator('button.ds-btn.primary').first()
      await tapLocator(page, saveBtn)
      await page.waitForTimeout(350)
    }
  }
}

async function readPageState(page) {
  const inspect = () =>
    page.evaluate(() => {
      const root = document.getElementById('root')
      const textLen = root?.innerText?.trim().length ?? 0
      const overflow = document.documentElement.scrollWidth > document.documentElement.clientWidth + 1
      return { textLen, overflow, hash: window.location.hash, dir: document.documentElement.dir }
    })
  try {
    return await inspect()
  } catch {
    await page.waitForTimeout(300)
    return inspect()
  }
}

function convertToMp4(webmPath) {
  const check = spawnSync('ffmpeg', ['-version'], { stdio: 'ignore' })
  if (check.status !== 0) return null
  const mp4Path = webmPath.replace(/\.webm$/i, '') + '.mp4'
  const conv = spawnSync(
    'ffmpeg',
    ['-y', '-i', webmPath, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', mp4Path],
    { stdio: 'ignore' },
  )
  return conv.status === 0 && fs.existsSync(mp4Path) ? mp4Path : null
}

const FLOWS = MODE === 'reel' ? REEL_FLOWS : TEST_FLOWS
let serverProc = null
let browser = null

try {
  serverProc = await ensureServer(BASE_URL)
  if (RECORD) {
    fs.rmSync(VIDEO_DIR, { recursive: true, force: true })
    fs.mkdirSync(VIDEO_DIR, { recursive: true })
    fs.mkdirSync(path.dirname(VIDEO_OUT), { recursive: true })
  }

  browser = await chromium.launch({ channel: 'chrome', headless: true })
  const context = await browser.newContext({
    viewport: { width: WIDTH, height: HEIGHT },
    deviceScaleFactor: 2,
    ...(RECORD ? { recordVideo: { dir: VIDEO_DIR, size: { width: WIDTH, height: HEIGHT } } } : {}),
  })

  const page = await context.newPage()
  const consoleErrors = []
  const pageErrors = []
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', err => {
    pageErrors.push(String(err))
  })

  await page.goto(`${BASE_URL}#splash`, { waitUntil: 'networkidle' })
  if (LANG === 'ar') {
    await setHash(page, 'language')
    await waitForRender(page)
    const arBtn = page.locator('button', { hasText: /العربية/i }).first()
    if ((await arBtn.count()) > 0) await arBtn.click().catch(() => {})
    await setHash(page, 'splash')
  }

  const results = []
  let activeSetupRoutes = new Set()

  for (const step of FLOWS) {
    if (!activeSetupRoutes.has(step.route)) {
      await navigateVia(page, step)
    }
    activeSetupRoutes = new Set()

    await waitForRender(page)
    const stateBeforeSetup = await readPageState(page)

    await runSetup(page, step.setup)
    if (step.setup === 'fillPhone') activeSetupRoutes.add('verification')
    if (step.setup === 'fillOtp') activeSetupRoutes.add('profile')
    if (step.setup === 'createAccount') activeSetupRoutes.add('welcome')
    if (step.setup === 'enterApp') activeSetupRoutes.add('home')

    await page.waitForTimeout(step.pause ?? PAUSE_MS)
    if (MODE === 'reel') await runReelAction(page, step.action)

    if (step.hideFromSummary) continue

    const screenNum = registryMap.get(step.route)
    const label = screenNum ? String(screenNum).padStart(2, '0') : '--'
    const routeMatched = stateBeforeSetup.hash === `#${step.route}`
    const ok = stateBeforeSetup.textLen > 0 && !stateBeforeSetup.overflow && routeMatched
    results.push({ ...step, label, ...stateBeforeSetup, routeMatched, ok })

    const rtlTag = stateBeforeSetup.dir === 'rtl' ? ' [RTL]' : ''
    const status = ok
      ? `PASS${rtlTag}`
      : `FAIL(route=${stateBeforeSetup.hash},text=${stateBeforeSetup.textLen},overflow=${stateBeforeSetup.overflow})`
    console.log(`${label} #${step.route} -> ${status}`)
  }

  const video = RECORD ? page.video() : null
  await context.close()
  await browser.close()
  browser = null

  let savedVideo = null
  let savedMp4 = null
  if (video) {
    const rawPath = await video.path()
    if (fs.existsSync(rawPath)) {
      fs.copyFileSync(rawPath, VIDEO_OUT)
      savedVideo = VIDEO_OUT
      if (MP4) savedMp4 = convertToMp4(VIDEO_OUT)
    }
    fs.rmSync(VIDEO_DIR, { recursive: true, force: true })
  }

  const failed = results.filter(r => !r.ok)
  console.log('\n--- SUMMARY ---')
  console.log(`Mode: ${MODE} (${LANG})`)
  console.log(`Screens checked: ${results.length}`)
  console.log(`Passed: ${results.length - failed.length}/${results.length}`)
  console.log(`Console errors: ${consoleErrors.length}`)
  console.log(`Page errors: ${pageErrors.length}`)
  if (savedVideo) console.log(`WebM: ${savedVideo}`)
  if (savedMp4) console.log(`MP4:  ${savedMp4}`)

  if (consoleErrors.length) console.error('Console errors:', consoleErrors)
  if (pageErrors.length) console.error('Page errors:', pageErrors)
  if (failed.length || consoleErrors.length || pageErrors.length) process.exitCode = 1
} finally {
  if (browser) await browser.close().catch(() => {})
  if (serverProc) serverProc.kill()
}
