/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#28A745', // Green from Behance
                dark: '#1E202C',    // Dark Blue/Black from Behance
            }
        },
    },
    plugins: [],
}
