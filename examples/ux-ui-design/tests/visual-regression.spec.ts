/**
 * Visual Regression Testing Patterns with Playwright
 *
 * This file demonstrates how to structure visual regression tests
 * that integrate with Claude Flow's visual-tester agent.
 */

import { test, expect } from '@playwright/test';

// Viewport configurations for responsive testing
const viewports = {
  mobile: { width: 375, height: 667 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1440, height: 900 },
  wide: { width: 1920, height: 1080 }
};

// Component states to capture
const componentStates = ['default', 'hover', 'focus', 'active', 'disabled'];

test.describe('Design System Visual Regression', () => {

  test.describe('Button Component', () => {
    const variants = ['primary', 'secondary', 'ghost', 'danger'];

    for (const variant of variants) {
      test(`Button ${variant} - all viewports`, async ({ page }) => {
        // Navigate to Storybook component
        await page.goto(`http://localhost:6006/iframe.html?id=button--${variant}`);

        for (const [name, size] of Object.entries(viewports)) {
          await page.setViewportSize(size);

          // Capture default state
          await expect(page.locator('#storybook-root')).toHaveScreenshot(
            `button-${variant}-${name}-default.png`
          );

          // Capture hover state
          await page.locator('button').hover();
          await expect(page.locator('#storybook-root')).toHaveScreenshot(
            `button-${variant}-${name}-hover.png`
          );

          // Capture focus state
          await page.locator('button').focus();
          await expect(page.locator('#storybook-root')).toHaveScreenshot(
            `button-${variant}-${name}-focus.png`
          );
        }
      });
    }
  });

  test.describe('Input Component', () => {
    const types = ['text', 'email', 'password', 'search'];

    for (const type of types) {
      test(`Input ${type} - validation states`, async ({ page }) => {
        await page.goto(`http://localhost:6006/iframe.html?id=input--${type}`);

        // Default state
        await expect(page.locator('#storybook-root')).toHaveScreenshot(
          `input-${type}-default.png`
        );

        // Focused with value
        await page.locator('input').focus();
        await page.locator('input').fill('Test value');
        await expect(page.locator('#storybook-root')).toHaveScreenshot(
          `input-${type}-filled.png`
        );

        // Error state (via Storybook args)
        await page.goto(`http://localhost:6006/iframe.html?id=input--${type}&args=error:true`);
        await expect(page.locator('#storybook-root')).toHaveScreenshot(
          `input-${type}-error.png`
        );
      });
    }
  });

  test.describe('Card Component', () => {
    test('Card variants - responsive', async ({ page }) => {
      const variants = ['basic', 'interactive', 'elevated'];

      for (const variant of variants) {
        await page.goto(`http://localhost:6006/iframe.html?id=card--${variant}`);

        // Test all viewports
        for (const [name, size] of Object.entries(viewports)) {
          await page.setViewportSize(size);
          await expect(page.locator('#storybook-root')).toHaveScreenshot(
            `card-${variant}-${name}.png`
          );
        }
      }
    });
  });

  test.describe('Typography', () => {
    test('Typography scale - all sizes', async ({ page }) => {
      await page.goto('http://localhost:6006/iframe.html?id=typography--scale');

      await expect(page.locator('#storybook-root')).toHaveScreenshot(
        'typography-scale.png'
      );
    });
  });

  test.describe('Color Palette', () => {
    test('Color tokens - light theme', async ({ page }) => {
      await page.goto('http://localhost:6006/iframe.html?id=tokens--colors');

      await expect(page.locator('#storybook-root')).toHaveScreenshot(
        'colors-light.png'
      );
    });

    test('Color tokens - dark theme', async ({ page }) => {
      await page.goto('http://localhost:6006/iframe.html?id=tokens--colors&globals=theme:dark');

      await expect(page.locator('#storybook-root')).toHaveScreenshot(
        'colors-dark.png'
      );
    });
  });
});

test.describe('Accessibility Snapshots', () => {
  test('Button accessibility tree', async ({ page }) => {
    await page.goto('http://localhost:6006/iframe.html?id=button--primary');

    // Get accessibility snapshot
    const snapshot = await page.accessibility.snapshot();

    // Verify button is accessible
    expect(snapshot).toBeTruthy();

    const button = findRole(snapshot, 'button');
    expect(button).toBeTruthy();
    expect(button?.name).toBeTruthy(); // Has accessible name
  });

  test('Form accessibility', async ({ page }) => {
    await page.goto('http://localhost:6006/iframe.html?id=form--complete');

    const snapshot = await page.accessibility.snapshot();

    // Verify form structure
    const form = findRole(snapshot, 'form');
    expect(form).toBeTruthy();

    // Verify all inputs have labels
    const textboxes = findAllRoles(snapshot, 'textbox');
    for (const textbox of textboxes) {
      expect(textbox.name).toBeTruthy();
    }
  });
});

// Helper functions
function findRole(node: any, role: string): any {
  if (node.role === role) return node;
  if (node.children) {
    for (const child of node.children) {
      const found = findRole(child, role);
      if (found) return found;
    }
  }
  return null;
}

function findAllRoles(node: any, role: string): any[] {
  const results: any[] = [];
  if (node.role === role) results.push(node);
  if (node.children) {
    for (const child of node.children) {
      results.push(...findAllRoles(child, role));
    }
  }
  return results;
}
