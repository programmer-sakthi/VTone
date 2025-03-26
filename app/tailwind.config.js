/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,ts,tsx}', './src/**/*.{js,ts,tsx}'],

  presets: [require('nativewind/preset')],
  theme: {
    colors: {
      header_bg: '##393C43',
      body_bg: '#111214',
      btn_red: '#FD5555',
    },
    extend: {},
  },
  plugins: [],
};
