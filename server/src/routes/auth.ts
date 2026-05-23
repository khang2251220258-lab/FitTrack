import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import { prisma } from '../lib/prisma.js'
import { requireAuth, type AuthenticatedRequest } from '../middleware/auth.js'
import { calculateBmi, calculateTdee } from '../lib/health.js'

export const authRouter = Router()

const registerSchema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(6),
    height: z.number().int().positive(),
    weight: z.number().positive(),
    targetWeight: z.number().positive(),
    age: z.number().int().positive(),
    gender: z.enum(['male', 'female']),
})

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
})

function signToken(userId: string) {
    return jwt.sign({ userId }, process.env.JWT_SECRET || 'dev-secret', { expiresIn: '7d' })
}

authRouter.post('/register', async (req, res) => {
    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Invalid payload', errors: parsed.error.flatten() })

    const { email, password, ...profile } = parsed.data
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) return res.status(409).json({ message: 'Email already in use' })

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await prisma.user.create({
        data: {
            email,
            passwordHash,
            ...profile,
            weightEntries: { create: [{ weight: profile.weight }] },
            goals: {
                create: [
                    {
                        title: 'Target Weight',
                        target: `${profile.targetWeight} kg`,
                        current: profile.weight,
                        max: profile.weight,
                        unit: 'kg',
                        completed: false,
                    },
                ],
            },
        },
    })

    return res.json({
        token: signToken(user.id),
        user: buildUserDto(user),
    })
})

authRouter.post('/login', async (req, res) => {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Invalid payload' })

    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } })
    if (!user) return res.status(401).json({ message: 'Invalid credentials' })

    const ok = await bcrypt.compare(parsed.data.password, user.passwordHash)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' })

    return res.json({
        token: signToken(user.id),
        user: buildUserDto(user),
    })
})

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.auth!.userId } })
    if (!user) return res.status(404).json({ message: 'User not found' })
    return res.json({ user: buildUserDto(user) })
})

const profileSchema = z.object({
    name: z.string().min(2).optional(),
    height: z.number().int().positive().optional(),
    weight: z.number().positive().optional(),
    targetWeight: z.number().positive().optional(),
    age: z.number().int().positive().optional(),
    gender: z.enum(['male', 'female']).optional(),
})

const waterSchema = z.object({
    amount: z.number().int().positive(),
})

const goalSchema = z.object({
    title: z.string().min(2),
    target: z.string().min(1),
    current: z.number().nonnegative(),
    max: z.number().positive(),
    unit: z.string().min(1),
})

authRouter.patch('/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = profileSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Invalid payload' })

    const updated = await prisma.user.update({
        where: { id: req.auth!.userId },
        data: parsed.data,
    })

    return res.json({ user: buildUserDto(updated) })
})

authRouter.get('/health', requireAuth, async (req: AuthenticatedRequest, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.auth!.userId },
        include: {
            waterLogs: { orderBy: { createdAt: 'desc' }, take: 7 },
            weightEntries: { orderBy: { createdAt: 'desc' }, take: 7 },
            goals: { orderBy: { updatedAt: 'desc' } },
        },
    })

    if (!user) return res.status(404).json({ message: 'User not found' })

    const bmi = calculateBmi(user.weight, user.height)
    const tdee = calculateTdee(user.weight, user.height, user.age, user.gender)
    const waterIntake = user.waterLogs.reduce((sum, log) => sum + log.amount, 0)
    const waterGoal = 2500
    const calorieGoal = tdee - 200
    const dailyCalories = Math.max(0, calorieGoal - 350)

    return res.json({
        bmi,
        tdee,
        waterIntake,
        waterGoal,
        dailyCalories,
        calorieGoal,
        currentWeight: user.weight,
        targetWeight: user.targetWeight,
        weightHistory: user.weightEntries.map((entry) => ({
            date: entry.createdAt.toISOString().slice(0, 10),
            weight: entry.weight,
        })),
        waterHistory: user.waterLogs.map((entry) => ({
            date: entry.createdAt.toISOString().slice(0, 10),
            amount: entry.amount,
        })),
        goals: user.goals,
    })
})

authRouter.post('/water', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = waterSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Invalid payload' })

    const entry = await prisma.waterLog.create({
        data: { userId: req.auth!.userId, amount: parsed.data.amount },
    })

    return res.json({ entry })
})

authRouter.get('/goals', requireAuth, async (req: AuthenticatedRequest, res) => {
    const goals = await prisma.goal.findMany({
        where: { userId: req.auth!.userId },
        orderBy: { updatedAt: 'desc' },
    })
    return res.json({ goals })
})

authRouter.post('/goals', requireAuth, async (req: AuthenticatedRequest, res) => {
    const parsed = goalSchema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: 'Invalid payload' })

    const goal = await prisma.goal.create({
        data: { ...parsed.data, completed: parsed.data.current >= parsed.data.max, userId: req.auth!.userId },
    })

    return res.status(201).json({ goal })
})

function buildUserDto(user: { id: string; name: string; email: string; height: number; weight: number; targetWeight: number; age: number; gender: 'male' | 'female' }) {
    return {
        id: user.id,
        name: user.name,
        email: user.email,
        height: user.height,
        weight: user.weight,
        targetWeight: user.targetWeight,
        age: user.age,
        gender: user.gender,
    }
}
