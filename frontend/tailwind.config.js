/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#315FEA',
          hover: '#254cd4',
          subtle: '#EEF2FF',
          50: '#F0F4FE',
          100: '#E2EAFE',
          500: '#315FEA',
          600: '#254CD4',
          700: '#1D3FAE',
        },
        secondary: {
          DEFAULT: '#64748B',
          hover: '#475569',
        },
        background: '#F7F8FA',
        card: '#FFFFFF',
        'text-primary': '#202938',
        'text-secondary': '#7B8495',
        border: '#E8EBF0',
        'border-strong': '#D3D8E2',
        success: {
          DEFAULT: '#16A36A',
          subtle: '#E8F7F0',
        },
        warning: {
          DEFAULT: '#E9A23B',
          subtle: '#FEF8ED',
        },
        danger: {
          DEFAULT: '#E05252',
          subtle: '#FDF2F2',
        },
      },
      borderRadius: {
        'card': '12px',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 1px 3px rgba(0, 0, 0, 0.04), 0 1px 2px rgba(0, 0, 0, 0.02)',
        'elevated': '0 4px 14px rgba(0, 0, 0, 0.06)',
      }
    },
  },
  plugins: [],
}
