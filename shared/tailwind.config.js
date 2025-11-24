/** @type {import('tailwindcss').Config} */
module.exports = {
  "content": [
    "./src/**/*.{js,jsx,ts,tsx}",
    "../../shared/src/**/*.{js,jsx,ts,tsx}",
    "../../libs/shared/src/**/*.{js,jsx,ts,tsx}"
  ],
  "theme": {
    "extend": {
      "colors": {
        "primary": {
          "main": "#0066CC",
          "soft": "#E6F2FF",
          "strong": "#0052A3",
          "onPrimary": "#FFFFFF"
        },
        "secondary": {
          "main": "#FF6B35",
          "soft": "#FFE4D6",
          "strong": "#E55A2B",
          "onSecondary": "#FFFFFF"
        },
        "accent": {
          "main": "#FFD700",
          "soft": "#FFF3CD",
          "strong": "#B8860B",
          "onAccent": "#000000"
        },
        "neutral": {
          "50": "#F9FAFB",
          "100": "#F3F4F6",
          "200": "#E5E7EB",
          "300": "#D1D5DB",
          "400": "#9CA3AF",
          "500": "#6B7280",
          "600": "#4B5563",
          "700": "#374151",
          "800": "#1F2937",
          "900": "#111827"
        },
        "semantic": {
          "success": "#10B981",
          "warning": "#F59E0B",
          "error": "#EF4444",
          "info": "#3B82F6"
        },
        "background": {
          "primary": "#F9FAFB",
          "secondary": "#FFFFFF",
          "body": "#F9FAFB",
          "surface": "#FFFFFF",
          "muted": "#F3F4F6",
          "tertiary": "#F3F4F6"
        },
        "text": {
          "primary": "#111827",
          "secondary": "#6B7280",
          "muted": "#9CA3AF",
          "tertiary": "#9CA3AF",
          "inverse": "#FFFFFF"
        }
      },
      "fontFamily": {
        "arabic": [
          "Cairo",
          "Segoe UI",
          "sans-serif"
        ],
        "english": [
          "Inter",
          "Segoe UI",
          "sans-serif"
        ]
      },
      "fontSize": {
        "xs": [
          "0.75rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "sm": [
          "0.875rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "base": [
          "1rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "lg": [
          "1.125rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "xl": [
          "1.25rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "2xl": [
          "1.5rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "3xl": [
          "1.875rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "4xl": [
          "2.25rempx",
          {
            "lineHeight": "1.5"
          }
        ],
        "5xl": [
          "3rempx",
          {
            "lineHeight": "1.5"
          }
        ]
      },
      "fontWeight": {
        "light": "300",
        "normal": "400",
        "medium": "500",
        "semibold": "600",
        "bold": "700"
      },
      "spacing": {
        "0": "0px",
        "1": "0.25rempx",
        "2": "0.5rempx",
        "3": "0.75rempx",
        "4": "1rempx",
        "5": "1.25rempx",
        "6": "1.5rempx",
        "8": "2rempx",
        "10": "2.5rempx",
        "12": "3rempx",
        "16": "4rempx",
        "20": "5rempx",
        "24": "6rempx"
      },
      "borderRadius": {
        "none": "0px",
        "sm": "0.125rempx",
        "base": "0.25rempx",
        "md": "0.375rempx",
        "lg": "0.5rempx",
        "xl": "0.75rempx",
        "2xl": "1rempx",
        "full": "9999px"
      },
      "boxShadow": {
        "sm": "0 1px 2px 0 rgba(0, 0, 0, 0.05)",
        "base": "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
        "md": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        "lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        "xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)"
      },
      "transitionDuration": {
        "fast": "150ms",
        "normal": "200ms",
        "slow": "300ms"
      },
      "animation": {
        "spin-slow": "spin 1.5s linear infinite"
      }
    }
  },
  "plugins": []
};
