export function calculateBmi(weight: number, heightCm: number) {
    if (!weight || !heightCm) return 0
    const heightM = heightCm / 100
    return Number((weight / (heightM * heightM)).toFixed(1))
}

export function calculateTdee(weight: number, heightCm: number, age: number, gender: 'male' | 'female') {
    const base = gender === 'male'
        ? 10 * weight + 6.25 * heightCm - 5 * age + 5
        : 10 * weight + 6.25 * heightCm - 5 * age - 161
    return Math.round(base * 1.2)
}
