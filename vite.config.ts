import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/]react(?:-dom)?[\\/]/ },
            { name: 'castle-render', test: /src[\\/]render[\\/]/ },
          ],
        },
      },
    },
  },
  test: { environment: 'node' },
})
