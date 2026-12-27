import { expect, test, type Page } from '@playwright/test'

/** Opens a tool from its tile on the home page, then goes back with "All tools" */
async function openToolAndGoBack(
  page: Page,
  { tile, path, heading }: { tile: string; path: string; heading: string },
) {
  await page.goto('./')
  await page.getByRole('link', { name: tile, exact: true }).click()

  const toolHeading = page.getByRole('heading', { level: 1, name: heading })
  await expect(page).toHaveURL(new RegExp(`/tools/${path}/?$`))
  await expect(toolHeading).toBeVisible()

  // A click is lost while the page loads or the dev server reloads it, so
  // retry for as long as this tool is still open
  await expect(async () => {
    if (await toolHeading.isVisible()) {
      await page
        .getByRole('button', { name: 'All tools' })
        .click({ timeout: 1000 })
    }
    await expect(page).toHaveURL(/\/tools\/?$/, { timeout: 1000 })
  }).toPass({ timeout: 15_000 })
  await expect(
    page.getByRole('heading', { level: 1, name: 'Publisher Tools' }),
  ).toBeVisible()
}

test('the Link tag generator tile opens the tool and leads back', async ({
  page,
}) => {
  await openToolAndGoBack(page, {
    tile: 'Link tag generator',
    path: 'link-tag',
    heading: 'Link Tag Generator',
  })
})

test('the Probabilistic revenue share tile opens the tool and leads back', async ({
  page,
}) => {
  await openToolAndGoBack(page, {
    tile: 'Probabilistic revenue share',
    path: 'prob-revshare',
    heading: 'Probabilistic Revenue Share',
  })
})

test('the Banner tile opens the tool and leads back', async ({ page }) => {
  await openToolAndGoBack(page, {
    tile: 'Banner',
    path: 'banner',
    heading: 'Banner',
  })
})

test('the Widget tile opens the tool and leads back', async ({ page }) => {
  await openToolAndGoBack(page, {
    tile: 'Widget',
    path: 'widget',
    heading: 'Widget',
  })
})

test('the Pay per Article tile opens the tool and leads back', async ({
  page,
}) => {
  await openToolAndGoBack(page, {
    tile: 'Pay per Article',
    path: 'paywall',
    heading: 'Pay per Article',
  })
})

test('the Google Offerwall tile opens the tool and leads back', async ({
  page,
}) => {
  await openToolAndGoBack(page, {
    tile: 'Google Offerwall',
    path: 'offerwall',
    heading: 'Offerwall experience',
  })
})

test('the WordPress plugin tile opens the plugin in a new tab', async ({
  page,
}) => {
  // Mock wordpress.org, so the test does not depend on an external site
  await page.context().route('https://wordpress.org/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: 'WordPress plugin page',
    }),
  )
  await page.goto('./')

  const newTabPromise = page.waitForEvent('popup')
  await page
    .getByRole('link', { name: 'WordPress plugin', exact: true })
    .click()
  const newTab = await newTabPromise

  await expect(newTab).toHaveURL(
    /^https:\/\/wordpress\.org\/plugins\/interledger-web-monetization-integration\/(\?|$)/,
  )
  await expect(newTab.getByText('WordPress plugin page')).toBeVisible()
})
