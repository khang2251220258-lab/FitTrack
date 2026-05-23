import express from 'express'
import cors from 'cors'
import { authRouter } from './routes/auth.js'

export function createApp() {
    const app = express()
    app.use(cors())
    app.use(express.json())

    app.get('/healthz', (_req, res) => {
        res.json({ ok: true })
    })

    app.use('/auth', authRouter)

    app.use((req, res) => {
        res.status(404).json({ message: `Route not found: ${req.method} ${req.path}` })
    })

    return app
}
