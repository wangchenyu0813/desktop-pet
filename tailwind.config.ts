import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}', './electron/**/*.ts'],
  theme: {
    extend: {
      colors: {
        ink: '#172033',
        muted: '#64748b',
        mist: '#eef8ff',
        cream: '#fff8ec',
        jd: '#e1251b',
        petblue: '#3f8cff',
        petcyan: '#35c7d6'
      },
      boxShadow: {
        glass: '0 24px 70px rgba(70, 103, 145, 0.18)',
        pet: '0 22px 42px rgba(63, 99, 145, 0.28)'
      },
      keyframes: {
        bob: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' }
        },
        dockIn: {
          from: { opacity: '0', transform: 'translateY(10px) scale(.98)' },
          to: { opacity: '1', transform: 'translateY(0) scale(1)' }
        },
        softPulse: {
          '0%, 100%': { opacity: '0.8' },
          '50%': { opacity: '1' }
        }
      },
      animation: {
        bob: 'bob 3.4s ease-in-out infinite',
        dockIn: 'dockIn .22s ease-out both',
        softPulse: 'softPulse 2.4s ease-in-out infinite'
      }
    }
  },
  plugins: []
} satisfies Config;
