import { test, expect } from '@playwright/test';

/**
 * DEV Navigation Acceptance Tests
 *
 * Tests direct navigation links implementation in DEV environment.
 * Requires authenticated Google session for Apps Script access.
 */

const HUB_DEV_URL = 'https://script.google.com/a/macros/redhat.com/s/AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21/dev';
const INTAKE_DEV_URL = 'https://script.google.com/a/macros/redhat.com/s/AKfycbyW_N668oLpaWMzrR1OXlYh9hTZ6Av33nCtegYUJAw/dev';

test.describe('Priority 1: Critical Navigation', () => {
  test('Hub DEV → Status Tracker → Intake DEV status page', async ({ page }) => {
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Click Status Tracker link
    const statusTrackerLink = page.locator('a.navButton.navLink:has-text("Status Tracker")');
    await expect(statusTrackerLink).toBeVisible();
    await statusTrackerLink.click();

    // Verify navigation to Intake DEV status page (same tab)
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('AKfycbyW_N668oLpaWMzrR1OXlYh9hTZ6Av33nCtegYUJAw/dev');
    expect(page.url()).toContain('?page=status');
  });

  test('Intake DEV → Explore Demos → Hub DEV', async ({ page }) => {
    await page.goto(INTAKE_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Click Explore Demos link
    const exploreDemosLink = page.locator('a.navButton.navLink:has-text("Explore Demos")');
    await expect(exploreDemosLink).toBeVisible();
    await exploreDemosLink.click();

    // Verify navigation to Hub DEV (same tab)
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('AKfycbxvHiD1Xab3gsf0pYA-k5ZejnRyabPupv6gULcY4m21/dev');
    expect(page.url()).not.toContain('?page=status');
  });

  test('Intake DEV → Status Tracker → Intake DEV status page', async ({ page }) => {
    await page.goto(INTAKE_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Click Status Tracker link
    const statusTrackerLink = page.locator('a.navButton.navLink:has-text("Status Tracker")');
    await expect(statusTrackerLink).toBeVisible();
    await statusTrackerLink.click();

    // Verify navigation to Intake DEV status page (same tab)
    await page.waitForLoadState('networkidle');
    expect(page.url()).toContain('AKfycbyW_N668oLpaWMzrR1OXlYh9hTZ6Av33nCtegYUJAw/dev');
    expect(page.url()).toContain('?page=status');
  });

  test('Hub Explore Demos → resets filters and scrolls to top', async ({ page }) => {
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Scroll down and apply a filter (if available)
    await page.evaluate(() => window.scrollTo(0, 500));

    // Click Explore Demos link
    const exploreDemosLink = page.locator('a.navButton.navLink:has-text("Explore Demos")');
    await expect(exploreDemosLink).toBeVisible();
    await exploreDemosLink.click();

    // Wait for navigation/reset
    await page.waitForTimeout(500);

    // Verify scroll position is at top
    const scrollY = await page.evaluate(() => window.scrollY);
    expect(scrollY).toBe(0);
  });

  test('DEV never routes to Production', async ({ page }) => {
    // Hub to Intake
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    const statusTrackerLink = page.locator('a.navButton.navLink:has-text("Status Tracker")');
    await statusTrackerLink.click();
    await page.waitForLoadState('networkidle');

    // Verify DEV URL, not Production
    expect(page.url()).toContain('/dev');
    expect(page.url()).not.toContain('/exec');

    // Intake to Hub
    const exploreDemosLink = page.locator('a.navButton.navLink:has-text("Explore Demos")');
    await exploreDemosLink.click();
    await page.waitForLoadState('networkidle');

    // Verify DEV URL, not Production
    expect(page.url()).toContain('/dev');
    expect(page.url()).not.toContain('/exec');
  });
});

test.describe('Priority 2: UI Behavior', () => {
  test('Active states render correctly', async ({ page }) => {
    // Hub: Explore Demos active
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    const hubExploreDemos = page.locator('a.navButton.navLink:has-text("Explore Demos")');
    await expect(hubExploreDemos).toHaveAttribute('aria-current', 'page');

    // Intake: No active state on intake page
    await page.goto(INTAKE_DEV_URL);
    await page.waitForLoadState('networkidle');

    const intakeExploreDemos = page.locator('a.navButton.navLink:has-text("Explore Demos")');
    await expect(intakeExploreDemos).not.toHaveAttribute('aria-current', 'page');

    const intakeStatusTracker = page.locator('a.navButton.navLink:has-text("Status Tracker")');
    await expect(intakeStatusTracker).not.toHaveAttribute('aria-current', 'page');

    // Intake Status Tracker: Status Tracker active
    await page.goto(INTAKE_DEV_URL + '?page=status');
    await page.waitForLoadState('networkidle');

    const statusTrackerActive = page.locator('a.navButton.navLink:has-text("Status Tracker")');
    await expect(statusTrackerActive).toHaveAttribute('aria-current', 'page');
  });

  test('Branding is not clickable', async ({ page }) => {
    // Hub branding
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    const hubBranding = page.locator('.brandLink');
    await expect(hubBranding).toHaveCSS('cursor', 'default');

    // Intake branding
    await page.goto(INTAKE_DEV_URL);
    await page.waitForLoadState('networkidle');

    const intakeBranding = page.locator('.brandLink');
    await expect(intakeBranding).toHaveCSS('cursor', 'default');
  });

  test('Create & Submit dropdown contains expected actions', async ({ page }) => {
    await page.goto(INTAKE_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Open dropdown
    const createSubmitBtn = page.locator('button:has-text("Create & Submit")');
    await createSubmitBtn.click();
    await page.waitForTimeout(300);

    // Verify "Request a New Demo" exists
    await expect(page.locator('.navDropdownItem:has-text("Request a New Demo")')).toBeVisible();

    // Verify "Submit a Demo for Review" exists
    await expect(page.locator('.navDropdownItem:has-text("Submit a Demo for Review")')).toBeVisible();

    // Verify "Check My Submissions" does NOT exist
    await expect(page.locator('.navDropdownItem:has-text("Check My Submissions")')).not.toBeVisible();
  });

  test('Resources and Account menus still work', async ({ page }) => {
    await page.goto(HUB_DEV_URL);
    await page.waitForLoadState('networkidle');

    // Open Resources dropdown
    const resourcesBtn = page.locator('button:has-text("Resources")');
    await resourcesBtn.click();
    await page.waitForTimeout(300);

    // Verify dropdown is visible
    await expect(page.locator('.navDropdownMenu.show')).toBeVisible();
  });
});

test.describe('Priority 3: Responsive Layout', () => {
  const viewports = [
    { width: 1440, height: 900, name: '1440px' },
    { width: 1024, height: 768, name: '1024px' },
    { width: 850, height: 768, name: '850px' },
    { width: 800, height: 768, name: '800px' },
    { width: 769, height: 768, name: '769px' },
    { width: 768, height: 1024, name: '768px' },
    { width: 375, height: 667, name: '375px' },
  ];

  for (const viewport of viewports) {
    test(`Hub layout at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(HUB_DEV_URL);
      await page.waitForLoadState('networkidle');

      // Check header is visible
      const header = page.locator('.headerContainer');
      await expect(header).toBeVisible();

      // For desktop/tablet, verify navigation links are visible
      if (viewport.width > 768) {
        await expect(page.locator('a.navButton.navLink:has-text("Explore Demos")')).toBeVisible();
        await expect(page.locator('a.navButton.navLink:has-text("Status Tracker")')).toBeVisible();
      } else {
        // Mobile: verify mobile menu toggle exists
        await expect(page.locator('.mobileMenuToggle')).toBeVisible();
      }

      // Check for horizontal overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow).toBe(false);
    });

    test(`Intake layout at ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto(INTAKE_DEV_URL);
      await page.waitForLoadState('networkidle');

      // Check header is visible
      const header = page.locator('.headerContainer');
      await expect(header).toBeVisible();

      // For desktop/tablet, verify navigation links are visible
      if (viewport.width > 768) {
        await expect(page.locator('a.navButton.navLink:has-text("Explore Demos")')).toBeVisible();
        await expect(page.locator('a.navButton.navLink:has-text("Status Tracker")')).toBeVisible();
      } else {
        // Mobile: verify mobile menu toggle exists
        await expect(page.locator('.mobileMenuToggle')).toBeVisible();
      }

      // Check for horizontal overflow
      const hasOverflow = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasOverflow).toBe(false);
    });
  }
});
