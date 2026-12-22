import { after, before, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'

let server, browser

before(async () => {
  server = await createServer({ server: { host: '127.0.0.1', port: 5189 } })
  await server.listen()
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome' })
})
after(async () => {
  await browser?.close()
  await server?.close()
})

async function open(t, path, respond, width = 1280) {
  const page = await browser.newPage({
    baseURL: server.resolvedUrls.local[0],
    viewport: { width, height: 780 },
  })
  const errors = []
  page.on('pageerror', (error) => errors.push(error.message))
  t.after(async () => {
    await page.close()
    assert.deepEqual(errors, [])
  })
  page.setDefaultTimeout(8000)
  // Intercept every data request even if a developer has configured a different API host.
  await page.route('**/*', async (route) => {
    const req = route.request()
    if (!['xhr', 'fetch'].includes(req.resourceType())) return route.continue()
    const key = new URL(req.url()).pathname.split('/').at(-1)
    const response = respond?.(key, req) ?? { json: { data: [] } }
    return route.fulfill(response)
  })
  await page.goto(path)
  await page.locator('main h1').waitFor()
  return page
}

test('The mobile tour, reduced motion and account link work without the API', async (t) => {
  const page = await open(t, '/', undefined, 375)
  assert.equal(await page.getByRole('link', { name: 'View demo' }).count(), 0)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  // The button's own hover transition can still be running after a click.
  const states = await page.locator('.scene').evaluate((el) =>
    el
      .getAnimations({ subtree: true })
      .filter((a) => a instanceof CSSAnimation)
      .map((a) => a.playState),
  )
  assert(states.length > 0 && states.every((state) => state === 'paused'))
  await page.emulateMedia({ reducedMotion: 'reduce' })
  assert.equal(
    await page.locator('.scene').evaluate((el) => el.getAnimations({ subtree: true }).length),
    0,
  )
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.getByRole('link', { name: 'How it works' }).click()
  const demo = page.locator('.preview')
  await demo.getByRole('button', { name: 'Create an order' }).click()
  await demo.getByText('Order #1048').waitFor()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth))
  await page.getByRole('link', { name: 'Get started' }).first().click()
  await page.waitForURL('**/register')
})

test('Order history summarizes orders, setup service and completions with animated icons', async (t) => {
  const history = [
    { activity: 'Customer added', customer_name: 'Alex' },
    { activity: 'Product added', subject: 'Desk lamp' },
    { order_number: 'ORD-1', handled_by_employee: { first_name: 'Alex' }, status: 'completed' },
    { order_number: 'ORD-2', handled_by_employee: null, status: 'processing' },
    { order_number: 'ORD-3', handled_by_employee: { first_name: 'Sam' }, status: 'completed' },
  ]
  const page = await open(t, '/history', () => ({ json: { data: history } }))
  await page.getByText('Customer added').waitFor()
  await page.getByText('Desk lamp').waitFor()
  const summary = page.getByRole('region', { name: 'Order history totals' })
  await summary.getByText('3', { exact: true }).waitFor()
  assert.deepEqual(await summary.locator('.metric strong').allTextContents(), ['3', '2', '2'])
  assert.equal(await summary.locator('.metric svg').count(), 3)
  assert.equal(
    await summary
      .locator('.metric svg')
      .first()
      .evaluate((el) => getComputedStyle(el).animationName.startsWith('icon-pop')),
    true,
  )
})

test('Product changes preserve drafts on failure and require deletion confirmation', async (t) => {
  let products = []
  const writes = []
  const page = await open(t, '/products', (_, request) => {
    const method = request.method()
    if (method === 'GET') return { json: { data: products } }
    writes.push(method)
    if (writes.length === 1)
      return { status: 422, json: { errors: { name: ['Use another name.'] } } }
    products = method === 'DELETE' ? [] : [{ ...request.postDataJSON(), id: 1 }]
    return { json: { data: products } }
  })
  const dialog = page.getByRole('dialog')
  const submit = () => dialog.locator('[type=submit]').click()
  const name = dialog.locator('[name=name]')
  await page.getByRole('button', { name: 'Add product' }).click()
  await name.fill('Display')
  await submit()
  await dialog.getByText('Use another name.').waitFor()
  assert.equal(await name.inputValue(), 'Display')
  await name.fill('Monitor')
  await submit()
  await page.getByRole('button', { name: 'Edit Monitor' }).click()
  await name.fill('Screen')
  await submit()
  await page.getByRole('button', { name: 'Delete Screen' }).click()
  assert.equal(await page.evaluate(() => document.activeElement.textContent.trim()), 'Cancel')
  await page.keyboard.press('Escape')
  assert.deepEqual(writes, ['POST', 'POST', 'PUT'])
  await page.getByRole('button', { name: 'Delete Screen' }).click()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await page.getByText('No products yet').waitFor()
  assert.equal(writes.at(-1), 'DELETE')
})

test('Mobile orders validate service placeholders before saving', async (t) => {
  let submitted
  const page = await open(
    t,
    '/orders',
    (key, request) => {
      if (request.method() === 'POST') submitted = request.postDataJSON()
      const data = {
        customers: [{ id: 3, name: 'Sample customer' }],
        products: [{ id: 1, name: 'Cable', price: 12 }],
        'service-teams': [{ id: 7, name: 'West' }],
        employees: [{ id: 8, first_name: 'Alex' }],
      }
      return { json: { data: data[key] || [] } }
    },
    360,
  )
  await page.getByRole('button', { name: 'Add order' }).click()
  const field = (name) => page.locator('dialog[open] [name="' + name + '"]')
  const save = () => page.locator('dialog[open] [type=submit]').click()
  assert.equal(await field('order_number').count(), 0)
  await field('order_date').fill('2026-01-10')
  await field('customer_id').selectOption('3')
  await field('items.0.product_id').selectOption('1')
  await page.getByLabel('Service team required').check()
  await save()
  await page.locator('[name=service_team_id][aria-invalid=true]').waitFor()
  assert.equal(submitted, undefined)
  await field('service_team_id').selectOption('7')
  await field('handled_by_employee_id').selectOption('8')
  await save()
  await page.getByRole('dialog').waitFor({ state: 'hidden' })
  assert.equal(submitted.service_team_id, 7)
  assert.equal(submitted.order_number, undefined)
  assert.equal(submitted.items[0].unit_price, 12)
})

test('Dashboard shows new orders and customers in recent activity', async (t) => {
  const recent_activity = [
    { activity: 'Order created', customer_name: 'Alex', order_number: 'ORD-1' },
    { activity: 'Customer added', customer_name: 'Jamie' },
  ]
  const page = await open(t, '/dashboard', () => ({ json: { recent_activity } }))
  const entries = page.locator('.activity li')
  await entries.getByText('Customer added').waitFor()
  assert.match(await entries.first().textContent(), /Alex.*ORD-1.*Order created/)
  assert.match(await entries.last().textContent(), /Jamie.*Customer added/)
})

test('Mobile product photo previews, saves, and can be removed', async (t) => {
  let rows = []
  const page = await open(
    t,
    '/products',
    (_, request) => {
      if (request.method() !== 'GET') rows = [{ ...request.postDataJSON(), id: 1 }]
      return { json: { data: rows } }
    },
    375,
  )
  await page.getByRole('button', { name: 'Add product' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.locator('[name=name]').fill('Photo test')
  const file = dialog.locator('input[type=file]')
  await file.setInputFiles({
    name: 'bad.png',
    mimeType: 'image/png',
    buffer: Buffer.from('invalid'),
  })
  await dialog.getByText(/Could not read/).waitFor()
  await file.setInputFiles({
    name: 'photo.png',
    mimeType: 'image/png',
    buffer: await page.screenshot(),
  })
  await dialog.getByAltText('Product preview').waitFor()
  await dialog.locator('[type=submit]').click()
  await page.getByRole('button', { name: 'Edit Photo test' }).click()
  assert.match(rows[0].image_url, /^data:image\/jpeg;base64,/)
  assert.ok(rows[0].image_url.length <= 65535)
  await dialog.getByRole('button', { name: 'Remove' }).click()
  await dialog.locator('[type=submit]').click()
  await dialog.waitFor({ state: 'hidden' })
  assert.equal(rows[0].image_url, null)
})
