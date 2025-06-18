/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './src/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        header_bg: '#393C43',
        body_bg: '#111214',
        btn_red: '#FD5555',
        btm_tab: '#393C43',
        bottom_sheet_gesture: '#D9D9D9',
        bottom_sheet_border: '#A8A8A8',
        gray: {
          90: '#24262B',
          80: '#151619',
        },
      },
      borderRadius: {
        '4xl': '24px',
      },
    },
  },
  plugins: [],
};
