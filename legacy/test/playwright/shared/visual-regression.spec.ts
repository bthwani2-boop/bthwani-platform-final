import { test, expect } from '@playwright/test';

test.describe('UI Components - Visual Regression Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to the visual testing page
    await page.goto('/test/visual-regression');

    // Wait for the page to be fully loaded
    await page.waitForLoadState('networkidle');
  });

  test('Button variants should match baseline', async ({ page }) => {
    // Wait for buttons to be visible
    await page.waitForSelector('[data-testid="button-primary"]');

    // Take screenshot of all button variants
    await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-all-variants.png');
  });

  test('Button primary should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-primary"]');
    await expect(button).toHaveScreenshot('button-primary.png');
  });

  test('Button secondary should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-secondary"]');
    await expect(button).toHaveScreenshot('button-secondary.png');
  });

  test('Button outline should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-outline"]');
    await expect(button).toHaveScreenshot('button-outline.png');
  });

  test('Button ghost should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-ghost"]');
    await expect(button).toHaveScreenshot('button-ghost.png');
  });

  test('Button danger should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-danger"]');
    await expect(button).toHaveScreenshot('button-danger.png');
  });

  test('Button loading state should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-loading"]');
    await expect(button).toHaveScreenshot('button-loading.png');
  });

  test('Button disabled state should match baseline', async ({ page }) => {
    const button = page.locator('[data-testid="button-disabled"]');
    await expect(button).toHaveScreenshot('button-disabled.png');
  });

  test('Card variants should match baseline', async ({ page }) => {
    await page.waitForSelector('[data-testid="card-default"]');
    await expect(page.locator('[data-testid="cards-container"]')).toHaveScreenshot('cards-all-variants.png');
  });

  test('Card default should match baseline', async ({ page }) => {
    const card = page.locator('[data-testid="card-default"]');
    await expect(card).toHaveScreenshot('card-default.png');
  });

  test('Card elevated should match baseline', async ({ page }) => {
    const card = page.locator('[data-testid="card-elevated"]');
    await expect(card).toHaveScreenshot('card-elevated.png');
  });

  test('Card outlined should match baseline', async ({ page }) => {
    const card = page.locator('[data-testid="card-outlined"]');
    await expect(card).toHaveScreenshot('card-outlined.png');
  });

  test('Card filled should match baseline', async ({ page }) => {
    const card = page.locator('[data-testid="card-filled"]');
    await expect(card).toHaveScreenshot('card-filled.png');
  });

  test('Input variants should match baseline', async ({ page }) => {
    await page.waitForSelector('[data-testid="input-default"]');
    await expect(page.locator('[data-testid="inputs-container"]')).toHaveScreenshot('inputs-all-variants.png');
  });

  test('Input default should match baseline', async ({ page }) => {
    const input = page.locator('[data-testid="input-default"]');
    await expect(input).toHaveScreenshot('input-default.png');
  });

  test('Input with error should match baseline', async ({ page }) => {
    const input = page.locator('[data-testid="input-error"]');
    await expect(input).toHaveScreenshot('input-error.png');
  });

  test('Input with helper text should match baseline', async ({ page }) => {
    const input = page.locator('[data-testid="input-helper"]');
    await expect(input).toHaveScreenshot('input-helper.png');
  });

  test('Modal should match baseline', async ({ page }) => {
    // Click to open modal
    await page.click('[data-testid="open-modal-button"]');

    // Wait for modal to appear
    await page.waitForSelector('[data-testid="modal"]');

    // Take screenshot of modal
    await expect(page.locator('[data-testid="modal"]')).toHaveScreenshot('modal-default.png');
  });

  test('Modal with footer should match baseline', async ({ page }) => {
    // Click to open modal with footer
    await page.click('[data-testid="open-modal-footer-button"]');

    // Wait for modal to appear
    await page.waitForSelector('[data-testid="modal-footer"]');

    // Take screenshot of modal
    await expect(page.locator('[data-testid="modal-footer"]')).toHaveScreenshot('modal-with-footer.png');
  });

  // RTL Tests
  test.describe('RTL Support', () => {
    test.beforeEach(async ({ page }) => {
      // Set RTL direction
      await page.evaluate(() => {
        document.documentElement.dir = 'rtl';
        document.documentElement.setAttribute('dir', 'rtl');
      });
    });

    test('Buttons in RTL should match baseline', async ({ page }) => {
      await page.waitForSelector('[data-testid="button-primary"]');
      await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-rtl.png');
    });

    test('Cards in RTL should match baseline', async ({ page }) => {
      await page.waitForSelector('[data-testid="card-default"]');
      await expect(page.locator('[data-testid="cards-container"]')).toHaveScreenshot('cards-rtl.png');
    });

    test('Inputs in RTL should match baseline', async ({ page }) => {
      await page.waitForSelector('[data-testid="input-default"]');
      await expect(page.locator('[data-testid="inputs-container"]')).toHaveScreenshot('inputs-rtl.png');
    });
  });

  // Dark theme tests
  test.describe('Dark Theme', () => {
    test.beforeEach(async ({ page }) => {
      // Set dark theme
      await page.evaluate(() => {
        document.documentElement.classList.add('dark');
      });
    });

    test('Buttons in dark theme should match baseline', async ({ page }) => {
      await page.waitForSelector('[data-testid="button-primary"]');
      await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-dark.png');
    });

    test('Cards in dark theme should match baseline', async ({ page }) => {
      await page.waitForSelector('[data-testid="card-default"]');
      await expect(page.locator('[data-testid="cards-container"]')).toHaveScreenshot('cards-dark.png');
    });
  });

  // Responsive tests
  test.describe('Responsive Design', () => {
    test('Mobile viewport - Buttons', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
      await page.waitForSelector('[data-testid="button-primary"]');
      await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-mobile.png');
    });

    test('Tablet viewport - Buttons', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 });
      await page.waitForSelector('[data-testid="button-primary"]');
      await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-tablet.png');
    });

    test('Desktop viewport - Buttons', async ({ page }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.waitForSelector('[data-testid="button-primary"]');
      await expect(page.locator('[data-testid="buttons-container"]')).toHaveScreenshot('buttons-desktop.png');
    });
  });
});
