/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    '../../shared/ui/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Brand Colors - BThwani (Token System)
        primary: {
          // Base - للعناوين والنصوص الرئيسية
          base: '#0A2F5C',
          DEFAULT: '#0A2F5C',
          // Bold - للعناوين الداكنة
          bold: '#051A2E',
          dark: '#071F3D',
          // Soft - للخلفيات والأقسام
          soft: '#E8F0F8',
          lighter: '#1A4A7A',
          // Medium - للحدود والتقسيمات
          medium: '#3B6B9A',
          // Light - للروابط والتفاعلات
          light: '#5A8BB8',
        },
        accent: {
          // Base - للأزرار الأساسية
          base: '#FF500D',
          DEFAULT: '#FF500D',
          // Bold - للـ Hover والأزرار النشطة
          bold: '#E0450B',
          dark: '#E0450B',
          // Soft - للـ Badges و Pills
          soft: '#FFE8E0',
          lighter: '#FF8659',
          // Medium - للتفاعلات الخفيفة
          medium: '#FF6B33',
          light: '#FF8C5A',
        },
        // Background Colors - 70-75% أبيض
        bg: {
          page: '#FFFFFF',
          DEFAULT: '#FFFFFF',
          muted: '#FAFBFC',
          subtle: '#F8FAFC',
        },
        // Text Colors
        text: {
          primary: '#0F172A', // أزرق/رمادي داكن للعناوين
          secondary: '#334155', // رمادي متوسط للنصوص
          muted: '#64748B', // رمادي فاتح للنصوص الثانوية
          accent: '#0A2F5C', // أزرق للروابط
        },
        // Cool Grays - متناسقة مع الأزرق
        gray: {
          50: '#FAFBFC',
          100: '#F8FAFC',
          200: '#F1F5F9',
          300: '#E2E8F0',
          400: '#CBD5E1',
          500: '#94A3B8',
          600: '#64748B',
          700: '#475569',
          800: '#334155',
          900: '#0F172A',
        },
        // System States
        success: {
          DEFAULT: '#059669',
          light: '#D1FAE5',
          dark: '#047857',
        },
        warning: {
          DEFAULT: '#F59E0B',
          light: '#FEF3C7',
          dark: '#D97706',
        },
        error: {
          DEFAULT: '#DC2626',
          light: '#FEE2E2',
          dark: '#B91C1C',
        },
        info: {
          DEFAULT: '#3B82F6',
          light: '#DBEAFE',
          dark: '#2563EB',
        },
      },
      fontFamily: {
        arabic: ['Cairo', 'sans-serif'],
        english: ['Inter', 'sans-serif'],
      },
      direction: {
        rtl: 'rtl',
        ltr: 'ltr',
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(10, 47, 92, 0.06)',
        'medium': '0 2px 8px rgba(10, 47, 92, 0.08)',
        'large': '0 4px 16px rgba(10, 47, 92, 0.12)',
        'accent': '0 2px 8px rgba(255, 80, 13, 0.15)',
      },
      backgroundColor: {
        'page': '#FFFFFF',
        'muted': '#FAFBFC',
        'subtle': '#F8FAFC',
      },
    },
  },
  plugins: [],
};
