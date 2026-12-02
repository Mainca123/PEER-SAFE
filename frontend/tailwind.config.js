/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif']
      },
      colors: {
        skybg: {
          50: '#f0f9ff',
          100: '#e0f2fe',
          200: '#dbeafe',
          300: '#bae6fd'
        }
      },
      boxShadow: {
        soft: '0 8px 30px rgba(2, 132, 199, 0.08)',
        card: '0 4px 20px rgba(3, 105, 161, 0.07)'
      }
    }
  },
  plugins: []
};
