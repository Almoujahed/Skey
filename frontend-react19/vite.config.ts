import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import obfuscator from 'rollup-plugin-obfuscator'
import path from 'path'

function getApiOrigin(mode: string): string {
  // loadEnv reads .env files for the current mode (development / production).
  const env = loadEnv(mode, process.cwd(), '')
  const apiUrl = env.VITE_API_URL || process.env.VITE_API_URL

  if (apiUrl && typeof apiUrl === 'string' && apiUrl.startsWith('http')) {
    try {
      return new URL(apiUrl).origin
    } catch {
      // fall through to default
    }
  }

  // Default backend for local development.
  return 'http://localhost:3001'
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const apiOrigin = getApiOrigin(mode)

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'icon-192x192.png', 'icon-512x512.png'],
        manifest: {
          name: 'SKEY STORE - Groceries Delivered in 10 Minutes',
          short_name: 'SKEY STORE',
          description: 'Fresh groceries delivered to your doorstep in Ethiopia',
          theme_color: '#f97316',
          background_color: '#ffffff',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          scope: '/',
          icons: [
            {
              src: '/icon-192x192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any maskable'
            },
            {
              src: '/icon-512x512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any maskable'
            }
          ],
          categories: ['shopping', 'food', 'lifestyle'],
          lang: 'en',
          dir: 'ltr',
          shortcuts: [
            {
              name: 'Cart',
              short_name: 'Cart',
              description: 'View your shopping cart',
              url: '/cart',
              icons: [{ src: '/icon-192x192.png', sizes: '192x192' }]
            },
            {
              name: 'Orders',
              short_name: 'Orders',
              description: 'View your orders',
              url: '/orders',
              icons: [{ src: '/icon-192x192.png', sizes: '192x192' }]
            }
          ]
        },
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2}'],
          runtimeCaching: [
            {
              urlPattern: /^https:\/\/images\.unsplash\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'unsplash-images',
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 60 * 60 * 24 * 30 // 30 days
                },
                cacheableResponse: {
                  statuses: [0, 200]
                }
              }
            },
            {
              urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
              handler: 'CacheFirst',
              options: {
                cacheName: 'google-fonts',
                expiration: {
                  maxEntries: 10,
                  maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
                }
              }
            }
          ]
        },
        devOptions: {
          enabled: true,
          type: 'module'
        }
      }),
      // Code obfuscation - only in production builds
      ...(mode === 'production' ? [obfuscator({
        compact: true,
        controlFlowFlattening: false, // Disabled for faster builds
        deadCodeInjection: false, // Disabled for faster builds
        disableConsoleOutput: true,
        identifierNamesGenerator: 'hexadecimal',
        log: false,
        numbersToExpressions: false, // Disabled for faster builds
        renameGlobals: false,
        selfDefending: false,
        simplify: true,
        splitStrings: true,
        splitStringsChunkLength: 10,
        stringArray: true,
        stringArrayCallsTransform: false,
        stringArrayEncoding: ['base64'],
        stringArrayIndexShift: true,
        stringArrayRotate: true,
        stringArrayShuffle: true,
        stringArrayWrappersCount: 1,
        stringArrayWrappersChainedCalls: false, // Disabled for faster builds
        stringArrayWrappersType: 'variable',
        stringArrayThreshold: 0.5,
        unicodeEscapeSequence: false,
        reservedNames: [
          '^require$',
          '^exports$',
          '^module$',
          '^__dirname$',
          '^__filename$',
          '^process$',
          '^Buffer$',
          '^console$',
          '^window$',
          '^document$',
          '^localStorage$',
          '^sessionStorage$',
          '^navigator$',
          '^fetch$',
          '^XMLHttpRequest$',
          '^setTimeout$',
          '^setInterval$',
          '^clearTimeout$',
          '^clearInterval$',
          '^Promise$',
          '^Error$',
          '^JSON$',
          '^Object$',
          '^Array$',
          '^String$',
          '^Number$',
          '^Boolean$',
          '^Date$',
          '^RegExp$',
          '^Math$',
        ],
      })] : []),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@features': path.resolve(__dirname, './src/features'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@stores': path.resolve(__dirname, './src/stores'),
        '@lib': path.resolve(__dirname, './src/lib'),
        '@types': path.resolve(__dirname, './src/types'),
        '@styles': path.resolve(__dirname, './src/styles'),
        '@assets': path.resolve(__dirname, './src/assets'),
      },
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
        },
        '/uploads': {
          target: apiOrigin,
          changeOrigin: true,
        },
      },
    },
    build: {
      outDir: 'dist',
      sourcemap: false, // Disable sourcemaps in production for security
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            ui: ['framer-motion', 'lucide-react', 'swiper'],
            query: ['@tanstack/react-query'],
            form: ['react-hook-form', 'zod', '@hookform/resolvers'],
          },
        },
      },
    },
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-router-dom'],
    },
  }
})
