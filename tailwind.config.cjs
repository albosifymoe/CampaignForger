/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./index.html",
        "./*.{ts,tsx}",
        "./components/**/*.{ts,tsx}",
    ],
    darkMode: 'class',
    theme: {
        extend: {
            colors: {
                // Preserve existing custom colors for backwards compatibility
                primary: "#8b5cf6",
                "primary-hover": "#7c3aed",
                "background-light": "#EAF0F6",
                "background-dark": "#0a0a1a",
                "card-light": "#FFFFFF",
                "card-dark": "#1a1a2e",
                "text-main": "#f1f5f9",
                "text-sub": "#94a3b8",
                "accent-green": "#22c55e",
                "accent-blue-soft": "#1e3a5f",

                // New Midnight Glass palette
                void: '#050510',
                obsidian: '#0a0a1a',
                slate: {
                    850: '#1a1a2e',
                    900: '#0f0f1a',
                },
                neon: {
                    violet: '#8b5cf6',
                    blue: '#3b82f6',
                    cyan: '#22d3ee',
                    pink: '#ec4899',
                    green: '#22c55e',
                },
                glass: {
                    light: 'rgba(255, 255, 255, 0.05)',
                    border: 'rgba(255, 255, 255, 0.1)',
                    white: 'rgba(255, 255, 255, 0.08)',
                },
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            borderRadius: {
                DEFAULT: '1rem',
                'xl': '1rem',
                '2xl': '1.5rem',
                '3xl': '2rem',
                '4xl': '2.5rem',
            },
            boxShadow: {
                'soft': '0 10px 40px -10px rgba(0, 0, 0, 0.3)',
                'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
                'inner-soft': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.1)',
                'glow': '0 0 20px rgba(139, 92, 246, 0.4)',
                'glow-lg': '0 0 40px rgba(139, 92, 246, 0.6)',
                'neon': '0 0 30px rgba(139, 92, 246, 0.5), 0 0 60px rgba(59, 130, 246, 0.3)',
            },
            animation: {
                'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                'float': 'float 6s ease-in-out infinite',
                'shimmer': 'shimmer 2s linear infinite',
                'glow': 'glow 2s ease-in-out infinite alternate',
                'gradient': 'gradient 8s ease infinite',
                'spin-slow': 'spin 3s linear infinite',
            },
            keyframes: {
                float: {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                shimmer: {
                    '0%': { backgroundPosition: '-200% 0' },
                    '100%': { backgroundPosition: '200% 0' },
                },
                glow: {
                    '0%': { boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)' },
                    '100%': { boxShadow: '0 0 40px rgba(139, 92, 246, 0.6)' },
                },
                gradient: {
                    '0%, 100%': { backgroundPosition: '0% 50%' },
                    '50%': { backgroundPosition: '100% 50%' },
                },
            },
            backdropBlur: {
                xs: '2px',
            },
        },
    },
    plugins: [],
}
