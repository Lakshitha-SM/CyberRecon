/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            boxShadow: {
                cyberGlow: '0 0 25px rgba(34, 211, 238, 0.15)',
                cyberGlowStrong: '0 0 35px rgba(34, 211, 238, 0.3)',
            },
        },
    },
    plugins: [],
}
