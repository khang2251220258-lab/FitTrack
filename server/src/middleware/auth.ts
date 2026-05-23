import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'

export interface AuthUser {
    userId: string
}

export interface AuthenticatedRequest extends Request {
    auth?: AuthUser
}

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const header = req.headers.authorization
    if (!header?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' })
    }

    const token = header.slice(7)
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret') as AuthUser
        req.auth = payload
        next()
    } catch {
        return res.status(401).json({ message: 'Invalid token' })
    }
}
