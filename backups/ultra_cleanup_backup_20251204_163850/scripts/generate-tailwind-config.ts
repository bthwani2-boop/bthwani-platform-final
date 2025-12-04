#!/usr/bin/env tsx
/**
 * Generate Tailwind Config from THEME_TOKENS.json
 *
 * This script reads the THEME_TOKENS.json file and generates
 * corresponding Tailwind CSS configuration files for web applications.
 */

import * as fs from 'fs';
import * as path from 'path';

interface ThemeTokens {
  colors: {
    primary: {
      main: string;
      soft: string;
      strong: string;
      onPrimary: string;
    };
    secondary: {
      main: string;
      soft: string;
      strong: string;
      onSecondary: string;
    };
    accent: {
      main: string;
      soft: string;
      strong: string;
      onAccent: string;
    };
    neutral: Record<string, string>;
    semantic: {
      success: string;
      warning: string;
      error: string;
      info: string;
    };
    background: {
      primary: string;
      secondary: string;
    };
    text: {
      primary: string;
      secondary: string;
      muted: string;
    };
  };
  typography: {
    fontFamilies: {
      arabic: string[];
      english: string[];
    };
    fontSizes: Record<string, string>;
    fontWeights: Record<string, number>;
    lineHeights: Record<string, number>;
  };
  spacing: Record<string, number>;
  borderRadius: Record<string, string>;
  shadows: Record<string, string>;
  transitions: Record<string, string>;
}

function loadThemeTokens(): ThemeTokens {
  const tokensPath = path.join(process.cwd(), 'designsystem', 'THEME_TOKENS.json');

  if (!fs.existsSync(tokensPath)) {
    throw new Error(`THEME_TOKENS.json not found at: ${tokensPath}`);
  }

  try {
    const tokensContent = fs.readFileSync(tokensPath, 'utf-8');
    return JSON.parse(tokensContent) as ThemeTokens;
  } catch (error) {
    throw new Error(`Failed to parse THEME_TOKENS.json: ${error}`);
  }
}

function generateTailwindConfig(tokens: ThemeTokens): string {
  const config = {
    content: [
      './src/**/*.{js,jsx,ts,tsx}',
      '../../shared/src/**/*.{js,jsx,ts,tsx}',
      '../../libs/shared/src/**/*.{js,jsx,ts,tsx}',
    ],
    theme: {
      extend: {
        colors: {
          primary: {
            main: tokens.colors.primary.main,
            soft: tokens.colors.primary.soft,
            strong: tokens.colors.primary.strong,
            'onPrimary': tokens.colors.primary.onPrimary,
          },
          secondary: {
            main: tokens.colors.secondary.main,
            soft: tokens.colors.secondary.soft,
            strong: tokens.colors.secondary.strong,
            'onSecondary': tokens.colors.secondary.onSecondary,
          },
          accent: {
            main: tokens.colors.accent.main,
            soft: tokens.colors.accent.soft,
            strong: tokens.colors.accent.strong,
            'onAccent': tokens.colors.accent.onAccent,
          },
          neutral: tokens.colors.neutral,
          semantic: tokens.colors.semantic,
          background: tokens.colors.background,
          text: tokens.colors.text,
        },
        fontFamily: {
          arabic: tokens.typography.fontFamilies.arabic,
          english: tokens.typography.fontFamilies.english,
        },
        fontSize: Object.fromEntries(
          Object.entries(tokens.typography.fontSizes).map(([key, value]) => [
            key,
            [`${value}px`, { lineHeight: tokens.typography.lineHeights.normal.toString() }],
          ])
        ),
        fontWeight: Object.fromEntries(
          Object.entries(tokens.typography.fontWeights).map(([key, value]) => [
            key,
            value.toString(),
          ])
        ),
        spacing: Object.fromEntries(
          Object.entries(tokens.spacing).map(([key, value]) => [
            key,
            `${value}px`,
          ])
        ),
        borderRadius: Object.fromEntries(
          Object.entries(tokens.borderRadius).map(([key, value]) => [
            key,
            value.includes('px') ? value : `${value}px`,
          ])
        ),
        boxShadow: tokens.shadows,
        transitionDuration: Object.fromEntries(
          Object.entries(tokens.transitions).map(([key, value]) => {
            // Extract duration from transition string (e.g., "150ms ease-in-out" -> "150ms")
            const duration = value.split(' ')[0];
            return [key, duration];
          })
        ),
        animation: {
          'spin-slow': 'spin 1.5s linear infinite',
        },
      },
    },
    plugins: [],
  };

  return `/** @type {import('tailwindcss').Config} */\nmodule.exports = ${JSON.stringify(config, null, 2)};\n`;
}

function updateSharedTailwindConfig(tokens: ThemeTokens): void {
  const configPath = path.join(process.cwd(), 'shared', 'tailwind.config.js');
  const configContent = generateTailwindConfig(tokens);

  fs.writeFileSync(configPath, configContent, 'utf-8');
  console.log(`✅ Updated shared/tailwind.config.js`);
}

function updateWebAppTailwindConfig(tokens: ThemeTokens): void {
  const configPath = path.join(process.cwd(), 'web', 'webapp', 'tailwind.config.js');

  if (!fs.existsSync(configPath)) {
    console.log(`⚠️  web/webapp/tailwind.config.js not found, skipping...`);
    return;
  }

  const configContent = generateTailwindConfig(tokens);
  fs.writeFileSync(configPath, configContent, 'utf-8');
  console.log(`✅ Updated web/webapp/tailwind.config.js`);
}

function updateWebsiteTailwindConfig(tokens: ThemeTokens): void {
  const configPath = path.join(process.cwd(), 'web', 'website', 'tailwind.config.js');

  if (!fs.existsSync(configPath)) {
    console.log(`⚠️  web/website/tailwind.config.js not found, skipping...`);
    return;
  }

  const configContent = generateTailwindConfig(tokens);
  fs.writeFileSync(configPath, configContent, 'utf-8');
  console.log(`✅ Updated web/website/tailwind.config.js`);
}

function updateDashboardsTailwindConfig(tokens: ThemeTokens): void {
  const configPath = path.join(process.cwd(), 'web', 'dashboards', 'tailwind.config.js');

  if (!fs.existsSync(configPath)) {
    console.log(`⚠️  web/dashboards/tailwind.config.js not found, skipping...`);
    return;
  }

  const configContent = generateTailwindConfig(tokens);
  fs.writeFileSync(configPath, configContent, 'utf-8');
  console.log(`✅ Updated web/dashboards/tailwind.config.js`);
}

function updatePartnerPortalTailwindConfig(tokens: ThemeTokens): void {
  const configPath = path.join(process.cwd(), 'web', 'partner-portal', 'tailwind.config.js');

  if (!fs.existsSync(configPath)) {
    console.log(`⚠️  web/partner-portal/tailwind.config.js not found, skipping...`);
    return;
  }

  const configContent = generateTailwindConfig(tokens);
  fs.writeFileSync(configPath, configContent, 'utf-8');
  console.log(`✅ Updated web/partner-portal/tailwind.config.js`);
}

function run(): void {
  console.log('🎨 Generating Tailwind configs from THEME_TOKENS.json...\n');

  try {
    const tokens = loadThemeTokens();
    console.log(`📖 Loaded THEME_TOKENS.json (version: ${tokens.version || 'latest'})`);

    // Update all Tailwind configs
    updateSharedTailwindConfig(tokens);
    updateWebAppTailwindConfig(tokens);
    updateWebsiteTailwindConfig(tokens);
    updateDashboardsTailwindConfig(tokens);
    updatePartnerPortalTailwindConfig(tokens);

    console.log('\n✅ All Tailwind configs updated successfully!');
    console.log('\n💡 Next steps:');
    console.log('   - Run your build process to apply changes');
    console.log('   - Test your components to ensure styling is correct');
    console.log('   - Update Storybook if needed');

  } catch (error) {
    console.error('❌ Error generating Tailwind configs:', error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  run();
}
