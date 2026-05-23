import bcrypt from 'bcryptjs'
import { prisma } from '../src/lib/prisma.js'

async function main() {
    await prisma.goal.deleteMany()
    await prisma.waterLog.deleteMany()
    await prisma.weightEntry.deleteMany()
    await prisma.user.deleteMany()

    const passwordHash = await bcrypt.hash('password123', 10)

    const user = await prisma.user.create({
        data: {
            name: 'Alex Johnson',
            email: 'alex@example.com',
            passwordHash,
            height: 175,
            weight: 72,
            targetWeight: 68,
            age: 28,
            gender: 'male',
            weightEntries: {
                create: [
                    { weight: 73.2 },
                    { weight: 72.8 },
                    { weight: 72.5 },
                    { weight: 72.3 },
                    { weight: 72.1 },
                    { weight: 72.0 },
                    { weight: 72.0 },
                ],
            },
            waterLogs: {
                create: [
                    { amount: 250 },
                    { amount: 350 },
                    { amount: 250 },
                    { amount: 350 },
                    { amount: 500 },
                    { amount: 250 },
                    { amount: 250 },
                ],
            },
            goals: {
                create: [
                    {
                        title: 'Target Weight',
                        target: '68 kg',
                        current: 72,
                        max: 72,
                        unit: 'kg',
                        completed: false,
                    },
                    {
                        title: 'Daily Water',
                        target: '2,500 ml',
                        current: 1950,
                        max: 2500,
                        unit: 'ml',
                        completed: false,
                    },
                    {
                        title: 'Calorie Budget',
                        target: '2,200 kcal',
                        current: 1850,
                        max: 2200,
                        unit: 'kcal',
                        completed: true,
                    },
                ],
            },
        },
    })

    console.log(`Seeded user ${user.email}`)
}

main()
    .catch((error) => {
        console.error(error)
        process.exitCode = 1
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
