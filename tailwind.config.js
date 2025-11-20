/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lavender-mist': '#C7B9FF',
        'pink-glow': '#F4C7DF',
        'sky-fade': '#A9D4FF',
        'warm-peach': '#FFD7B5',
        'mint-whisper': '#CFF8E3',
        'snow-white': '#FAFAFA',
        'cloud-gray': '#E5E7EB',
        'charcoal-soft': '#1F2937',
        'honey-gold': '#F6C76E',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 3s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 20px rgba(199, 185, 255, 0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(199, 185, 255, 0.6)' },
        }
      }
    },
  },
  plugins: [],
}

