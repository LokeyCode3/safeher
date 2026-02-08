/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#E11D48', // Rose-600
        secondary: '#F43F5E', // Rose-500
        accent: '#FB7185', // Rose-400
      }
    },
  },
  plugins: [],
}
