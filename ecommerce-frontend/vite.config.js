import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [react],

    server: {
        port: 5173,
        host: true,
        allowedHosts: ["commonly-selling-prot-contract.trycloudflare.com"]
    }
})