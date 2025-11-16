import { defineConfig } from 'vite';
import { resolve } from 'path';
import compression from 'vite-plugin-compression';

export default defineConfig({
  build: {
    // Output directory (for testing, actual files stay in root for GitHub Pages)
    outDir: 'dist',

    // Generate sourcemaps for debugging
    sourcemap: true,

    // Minification settings
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: false,
        drop_debugger: true,
        pure_funcs: ['console.log']
      },
      format: {
        comments: false
      }
    },

    // Library mode for CDN files
    lib: {
      entry: {
        'smooth-scroll': resolve(__dirname, 'src/smooth-scroll.js'),
        'recent-posts': resolve(__dirname, 'src/recent-posts.js'),
        'lazyload': resolve(__dirname, 'src/lazyload.js')
      },
      formats: ['iife'],
      name: 'CDN'
    },

    // Rollup options
    rollupOptions: {
      output: {
        // Preserve file names
        entryFileNames: '[name].min.js',
        assetFileNames: '[name].[ext]'
      }
    }
  },

  plugins: [
    // Gzip compression
    compression({
      algorithm: 'gzip',
      ext: '.gz'
    }),
    // Brotli compression
    compression({
      algorithm: 'brotliCompress',
      ext: '.br'
    })
  ],

  // Server configuration for development
  server: {
    port: 3000,
    open: true
  },

  // Preview configuration
  preview: {
    port: 4173
  }
});
