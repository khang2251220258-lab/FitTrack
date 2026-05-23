import { useEffect, useMemo, useState } from 'react'
import {
    ActivityIndicator,
    Pressable,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native'
import { StatusBar } from 'expo-status-bar'
import * as SecureStore from 'expo-secure-store'
import { api, type AuthPayload } from './src/api'

type Screen = 'login' | 'register' | 'dashboard' | 'bmi' | 'water' | 'goals' | 'statistics' | 'profile'
type MainScreen = Exclude<Screen, 'login' | 'register'>
type Gender = 'male' | 'female'

type HealthSnapshot = {
    bmi: number
    tdee: number
    waterIntake: number
    waterGoal: number
    dailyCalories: number
    calorieGoal: number
    currentWeight: number
    targetWeight: number
    weightHistory: Array<{ date: string; weight: number }>
    waterHistory: Array<{ date: string; amount: number }>
    goals: Array<{ id: string; title: string; target: string; current: number; max: number; unit: string; completed: boolean }>
}

export default function App() {
    const [screen, setScreen] = useState<Screen>('login')
    const [token, setToken] = useState<string | null>(null)
    const [session, setSession] = useState<AuthPayload | null>(null)
    const [health, setHealth] = useState<HealthSnapshot | null>(null)
    const [booting, setBooting] = useState(true)

    const persistToken = async (nextToken: string | null) => {
        if (nextToken) {
            await SecureStore.setItemAsync('fittrack-token', nextToken)
        } else {
            await SecureStore.deleteItemAsync('fittrack-token')
        }
    }

    const refreshHealth = async (authToken: string) => {
        const snapshot = await api.health(authToken) as HealthSnapshot
        setHealth(snapshot)
    }

    const handleAuth = async (result: AuthPayload) => {
        setToken(result.token)
        setSession(result)
        setScreen('dashboard')
        await persistToken(result.token)
        await refreshHealth(result.token)
    }

    useEffect(() => {
        const restoreSession = async () => {
            try {
                const savedToken = await SecureStore.getItemAsync('fittrack-token')
                if (!savedToken) {
                    return
                }
                const { user } = await api.me(savedToken)
                setToken(savedToken)
                setSession({ token: savedToken, user })
                setScreen('dashboard')
                await refreshHealth(savedToken)
            } catch {
                await persistToken(null)
            } finally {
                setBooting(false)
            }
        }

        restoreSession()
    }, [])

    useEffect(() => {
        if (!token || booting) return
        api.me(token).then(({ user }) => {
            setSession((current) => current ? { ...current, user } : current)
            refreshHealth(token).catch(() => undefined)
        }).catch(() => {
            setToken(null)
            setSession(null)
            setScreen('login')
            persistToken(null).catch(() => undefined)
        })
    }, [booting, token])

    if (!token || !session) {
        return (
            <AuthFlow
                screen={screen}
                setScreen={setScreen}
                onAuth={handleAuth}
                initialEmail="alex@example.com"
                initialPassword="password123"
                restoring={booting}
            />
        )
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <View style={styles.backgroundGlowTop} />
            <View style={styles.backgroundGlowBottom} />
            <View style={styles.shell}>
                <View style={styles.headerCard}>
                    <View>
                        <Text style={styles.brand}>FitTrack</Text>
                        <Text style={styles.headerText}>Xin chào, {session.user.name}</Text>
                        <Text style={styles.subtleLight}>Theo dõi BMI, nước uống, mục tiêu và thống kê sức khỏe</Text>
                    </View>
                    <Pressable style={styles.pillButton} onPress={() => setScreen('profile')}>
                        <Text style={styles.pillButtonText}>Hồ sơ</Text>
                    </Pressable>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    {screen === 'dashboard' && <DashboardScreen session={session} health={health} onOpen={(next) => setScreen(next)} />}
                    {screen === 'bmi' && <BMIScreen session={session} token={token} health={health} onRefresh={() => refreshHealth(token)} />}
                    {screen === 'water' && <WaterScreen health={health} onRefresh={() => refreshHealth(token)} token={token} />}
                    {screen === 'goals' && <GoalsScreen health={health} onRefresh={() => refreshHealth(token)} token={token} />}
                    {screen === 'statistics' && <StatisticsScreen health={health} />}
                    {screen === 'profile' && <ProfileScreen session={session} onLogout={async () => { setToken(null); setSession(null); setHealth(null); setScreen('login'); await persistToken(null) }} />}
                </ScrollView>

                <BottomNav screen={screen as MainScreen} onChange={(next) => setScreen(next)} />
            </View>
        </SafeAreaView>
    )
}

function AuthFlow({
    screen,
    setScreen,
    onAuth,
    initialEmail,
    initialPassword,
    restoring,
}: {
    screen: Screen
    setScreen: (screen: Screen) => void
    onAuth: (result: AuthPayload) => void
    initialEmail: string
    initialPassword: string
    restoring: boolean
}) {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [name, setName] = useState('Alex Johnson')
    const [email, setEmail] = useState(initialEmail)
    const [password, setPassword] = useState(initialPassword)
    const [height, setHeight] = useState('175')
    const [weight, setWeight] = useState('72')
    const [targetWeight, setTargetWeight] = useState('68')
    const [age, setAge] = useState('28')
    const [gender, setGender] = useState<Gender>('male')

    const handleLogin = async () => {
        setLoading(true)
        setError('')
        try {
            onAuth(await api.login({ email, password }))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Đăng nhập thất bại')
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async () => {
        setLoading(true)
        setError('')
        try {
            onAuth(await api.register({
                name,
                email,
                password,
                height: Number(height),
                weight: Number(weight),
                targetWeight: Number(targetWeight),
                age: Number(age),
                gender,
            }))
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Đăng ký thất bại')
        } finally {
            setLoading(false)
        }
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="dark" />
            <ScrollView contentContainerStyle={styles.authContent}>
                <View style={styles.hero}>
                    <Text style={styles.brand}>FitTrack</Text>
                    <Text style={styles.heroTitle}>Mobile health tracker</Text>
                    <Text style={styles.subtle}>React Native app kết nối Express API + SQLite</Text>
                </View>

                {loading && (
                    <View style={styles.card}>
                        <ActivityIndicator />
                        <Text style={styles.subtle}>Đang khôi phục phiên đăng nhập...</Text>
                    </View>
                )}

                <View style={styles.card}>
                    <Text style={styles.cardTitle}>{screen === 'login' ? 'Đăng nhập' : 'Tạo tài khoản'}</Text>

                    {screen === 'register' && (
                        <>
                            <TextInput value={name} onChangeText={setName} placeholder="Họ tên" style={styles.input} />
                            <TextInput value={height} onChangeText={setHeight} placeholder="Chiều cao (cm)" keyboardType="numeric" style={styles.input} />
                            <TextInput value={weight} onChangeText={setWeight} placeholder="Cân nặng (kg)" keyboardType="numeric" style={styles.input} />
                            <TextInput value={targetWeight} onChangeText={setTargetWeight} placeholder="Mục tiêu cân nặng (kg)" keyboardType="numeric" style={styles.input} />
                            <TextInput value={age} onChangeText={setAge} placeholder="Tuổi" keyboardType="numeric" style={styles.input} />
                            <View style={styles.segmentRow}>
                                <SegmentButton label="Nam" active={gender === 'male'} onPress={() => setGender('male')} />
                                <SegmentButton label="Nữ" active={gender === 'female'} onPress={() => setGender('female')} />
                            </View>
                        </>
                    )}

                    <TextInput value={email} onChangeText={setEmail} placeholder="Email" autoCapitalize="none" style={styles.input} />
                    <TextInput value={password} onChangeText={setPassword} placeholder="Mật khẩu" secureTextEntry style={styles.input} />

                    {!!error && <Text style={styles.error}>{error}</Text>}
                    {loading && <ActivityIndicator />}

                    <Pressable style={styles.primaryButton} onPress={screen === 'login' ? handleLogin : handleRegister}>
                        <Text style={styles.primaryButtonText}>{screen === 'login' ? 'Đăng nhập' : 'Đăng ký'}</Text>
                    </Pressable>

                    <Pressable onPress={() => setScreen(screen === 'login' ? 'register' : 'login')}>
                        <Text style={styles.linkText}>{screen === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập'}</Text>
                    </Pressable>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}

function DashboardScreen({
    session,
    health,
    onOpen,
}: {
    session: AuthPayload
    health: HealthSnapshot | null
    onOpen: (screen: Screen) => void
}) {
    const waterProgress = health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0
    const calorieProgress = health ? Math.min(100, Math.round((health.dailyCalories / Math.max(health.calorieGoal, 1)) * 100)) : 0

    return (
        <View style={styles.sectionStack}>
            <View style={styles.heroCard}>
                <Text style={styles.sectionLabelLight}>Today</Text>
                <Text style={styles.sectionTitleLight}>{session.user.name}</Text>
                <Text style={styles.subtleLight}>Mục tiêu hôm nay: uống đủ nước, giữ cân nặng và theo dõi tiến độ.</Text>
                <View style={styles.heroMetricsRow}>
                    <View style={styles.heroMetric}>
                        <Text style={styles.heroMetricValue}>{health?.bmi?.toFixed(1) ?? '--'}</Text>
                        <Text style={styles.heroMetricLabel}>BMI</Text>
                    </View>
                    <View style={styles.heroMetric}>
                        <Text style={styles.heroMetricValue}>{health ? `${health.waterIntake} ml` : '--'}</Text>
                        <Text style={styles.heroMetricLabel}>Nước</Text>
                    </View>
                </View>
            </View>

            <View style={styles.grid2}>
                <StatCard label="BMI" value={health?.bmi?.toFixed(1) ?? '--'} onPress={() => onOpen('bmi')} />
                <StatCard label="Water" value={health ? `${health.waterIntake} ml` : '--'} onPress={() => onOpen('water')} />
                <StatCard label="Calories" value={health ? `${health.dailyCalories}` : '--'} onPress={() => onOpen('statistics')} />
                <StatCard label="Goals" value={health?.goals?.length?.toString() ?? '--'} onPress={() => onOpen('goals')} />
            </View>

            <View style={styles.card}>
                <Text style={styles.cardTitle}>Tiến độ hôm nay</Text>
                <ProgressRow label="Nước" value={`${waterProgress}%`} progress={waterProgress} />
                <ProgressRow label="Calories" value={`${calorieProgress}%`} progress={calorieProgress} />
                <View style={styles.inlineMetaRow}>
                    <View>
                        <Text style={styles.inlineMetaLabel}>TDEE</Text>
                        <Text style={styles.inlineMetaValue}>{health?.tdee ?? '--'}</Text>
                    </View>
                    <View>
                        <Text style={styles.inlineMetaLabel}>Target</Text>
                        <Text style={styles.inlineMetaValue}>{health?.targetWeight ?? session.user.targetWeight} kg</Text>
                    </View>
                </View>
            </View>
        </View>
    )
}

function BMIScreen({
    session,
    token,
    health,
    onRefresh,
}: {
    session: AuthPayload
    token: string
    health: HealthSnapshot | null
    onRefresh: () => void
}) {
    const [weight, setWeight] = useState(String(session.user.weight))
    const [height, setHeight] = useState(String(session.user.height))
    const [saving, setSaving] = useState(false)

    const bmi = useMemo(() => {
        const h = Number(height)
        const w = Number(weight)
        if (!h || !w) return 0
        const meters = h / 100
        return Number((w / (meters * meters)).toFixed(1))
    }, [height, weight])

    const save = async () => {
        setSaving(true)
        try {
            await api.updateMe(token, {
                height: Number(height),
                weight: Number(weight),
            })
            await onRefresh()
        } finally {
            setSaving(false)
        }
    }

    return (
        <View style={styles.sectionStack}>
            <View style={styles.card}>
                <Text style={styles.sectionLabel}>BMI Calculator</Text>
                <Text style={styles.bigNumber}>{bmi || health?.bmi || '--'}</Text>
                <Text style={styles.subtle}>Chỉ số BMI hiện tại</Text>
            </View>
            <View style={styles.card}>
                <TextInput value={height} onChangeText={setHeight} keyboardType="numeric" placeholder="Chiều cao (cm)" style={styles.input} />
                <TextInput value={weight} onChangeText={setWeight} keyboardType="numeric" placeholder="Cân nặng (kg)" style={styles.input} />
                <Pressable style={styles.primaryButton} onPress={save} disabled={saving}>
                    <Text style={styles.primaryButtonText}>{saving ? 'Đang lưu...' : 'Cập nhật BMI'}</Text>
                </Pressable>
            </View>
        </View>
    )
}

function WaterScreen({
    health,
    onRefresh,
    token,
}: {
    health: HealthSnapshot | null
    onRefresh: () => void
    token: string
}) {
    const options = [150, 250, 350, 500]
    const addWater = async (amount: number) => {
        await api.addWater(token, amount)
        await onRefresh()
    }

    return (
        <View style={styles.sectionStack}>
            <View style={styles.card}>
                <Text style={styles.sectionLabel}>Water Tracker</Text>
                <Text style={styles.bigNumber}>{health?.waterIntake ?? '--'} ml</Text>
                <Text style={styles.subtle}>Mục tiêu {health?.waterGoal ?? 2500} ml</Text>
                <ProgressRow
                    label="Hoàn thành"
                    value={`${health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0}%`}
                    progress={health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0}
                />
            </View>
            <View style={styles.grid2}>
                {options.map((amount) => (
                    <Pressable key={amount} style={styles.chip} onPress={() => addWater(amount)}>
                        <Text style={styles.chipText}>+{amount} ml</Text>
                    </Pressable>
                ))}
            </View>
        </View>
    )
}

function GoalsScreen({
    health,
    onRefresh,
    token,
}: {
    health: HealthSnapshot | null
    onRefresh: () => void
    token: string
}) {
    const [title, setTitle] = useState('Daily Water')
    const [target, setTarget] = useState('2,500 ml')
    const [current, setCurrent] = useState('1950')
    const [max, setMax] = useState('2500')
    const [unit, setUnit] = useState('ml')
    const [saving, setSaving] = useState(false)

    const addGoal = async () => {
        setSaving(true)
        try {
            await api.createGoal(token, {
                title,
                target,
                current: Number(current),
                max: Number(max),
                unit,
            })
            await onRefresh()
        } finally {
            setSaving(false)
        }
    }

    return (
        <View style={styles.sectionStack}>
            <View style={styles.card}>
                <Text style={styles.sectionLabel}>Goals</Text>
                <Text style={styles.bigNumber}>{health?.goals?.length ?? 0}</Text>
                <Text style={styles.subtle}>Mục tiêu đang theo dõi</Text>
            </View>
            <View style={styles.card}>
                <TextInput value={title} onChangeText={setTitle} placeholder="Tiêu đề" style={styles.input} />
                <TextInput value={target} onChangeText={setTarget} placeholder="Mục tiêu" style={styles.input} />
                <TextInput value={current} onChangeText={setCurrent} keyboardType="numeric" placeholder="Current" style={styles.input} />
                <TextInput value={max} onChangeText={setMax} keyboardType="numeric" placeholder="Max" style={styles.input} />
                <TextInput value={unit} onChangeText={setUnit} placeholder="Unit" style={styles.input} />
                <Pressable style={styles.primaryButton} onPress={addGoal} disabled={saving}>
                    <Text style={styles.primaryButtonText}>{saving ? 'Đang lưu...' : 'Thêm goal'}</Text>
                </Pressable>
            </View>
        </View>
    )
}

function StatisticsScreen({ health, onBack }: { health: HealthSnapshot | null; onBack?: () => void }) {
    return (
        <View style={styles.sectionStack}>
            <View style={styles.card}>
                <Text style={styles.sectionLabel}>Statistics</Text>
                <Text style={styles.bigNumber}>{health?.bmi?.toFixed(1) ?? '--'}</Text>
                <Text style={styles.subtle}>BMI</Text>
            </View>
            <View style={styles.card}>
                <Text style={styles.cardTitle}>Weight History</Text>
                {(health?.weightHistory ?? []).map((item) => (
                    <Text key={`${item.date}-${item.weight}`} style={styles.listText}>{item.date}: {item.weight} kg</Text>
                ))}
            </View>
        </View>
    )
}

function ProfileScreen({
    session,
    onLogout,
}: {
    session: AuthPayload
    onLogout: () => Promise<void> | void
}) {
    return (
        <View style={styles.sectionStack}>
            <View style={styles.card}>
                <Text style={styles.sectionLabel}>Profile</Text>
                <Text style={styles.sectionTitle}>{session.user.name}</Text>
                <Text style={styles.subtle}>{session.user.email}</Text>
                <View style={styles.profilePillRow}>
                    <View style={styles.profilePill}><Text style={styles.profilePillLabel}>Height</Text><Text style={styles.profilePillValue}>{session.user.height} cm</Text></View>
                    <View style={styles.profilePill}><Text style={styles.profilePillLabel}>Weight</Text><Text style={styles.profilePillValue}>{session.user.weight} kg</Text></View>
                </View>
                <Text style={styles.listText}>Height: {session.user.height} cm</Text>
                <Text style={styles.listText}>Weight: {session.user.weight} kg</Text>
                <Text style={styles.listText}>Target: {session.user.targetWeight} kg</Text>
            </View>
            <Pressable style={[styles.primaryButton, styles.logoutButton]} onPress={onLogout}>
                <Text style={styles.primaryButtonText}>Đăng xuất</Text>
            </Pressable>
        </View>
    )
}

function TabButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <Pressable style={[styles.tabButton, active && styles.tabButtonActive]} onPress={onPress}>
            <Text style={[styles.tabButtonText, active && styles.tabButtonTextActive]}>{label}</Text>
        </Pressable>
    )
}

function BottomNav({ screen, onChange }: { screen: MainScreen; onChange: (screen: MainScreen) => void }) {
    return (
        <View style={styles.bottomNavWrap}>
            <View style={styles.bottomNav}>
                {TAB_ITEMS.map((item) => {
                    const active = screen === item.key
                    return (
                        <Pressable key={item.key} style={styles.bottomNavItem} onPress={() => onChange(item.key)}>
                            <View style={[styles.bottomNavIcon, active && styles.bottomNavIconActive]}>
                                <Text style={[styles.bottomNavIconText, active && styles.bottomNavIconTextActive]}>{item.icon}</Text>
                            </View>
                            <Text style={[styles.bottomNavLabel, active && styles.bottomNavLabelActive]}>{item.label}</Text>
                        </Pressable>
                    )
                })}
            </View>
        </View>
    )
}

function SegmentButton({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
    return (
        <Pressable style={[styles.segmentButton, active && styles.segmentButtonActive]} onPress={onPress}>
            <Text style={[styles.segmentButtonText, active && styles.segmentButtonTextActive]}>{label}</Text>
        </Pressable>
    )
}

function StatCard({ label, value, onPress }: { label: string; value: string; onPress: () => void }) {
    return (
        <Pressable style={styles.statCard} onPress={onPress}>
            <Text style={styles.sectionLabel}>{label}</Text>
            <Text style={styles.statValue}>{value}</Text>
        </Pressable>
    )
}

function ProgressRow({ label, value, progress }: { label: string; value: string; progress: number }) {
    return (
        <View style={styles.progressGroup}>
            <View style={styles.progressRow}>
                <Text style={styles.progressLabel}>{label}</Text>
                <Text style={styles.progressValue}>{value}</Text>
            </View>
            <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${Math.max(4, progress)}%` }]} />
            </View>
        </View>
    )
}

const TAB_ITEMS: Array<{ key: MainScreen; label: string; icon: string }> = [
    { key: 'dashboard', label: 'Home', icon: '⌂' },
    { key: 'bmi', label: 'BMI', icon: '◔' },
    { key: 'water', label: 'Water', icon: '◌' },
    { key: 'goals', label: 'Goals', icon: '◎' },
    { key: 'statistics', label: 'Stats', icon: '▤' },
    { key: 'profile', label: 'Profile', icon: '◉' },
]

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#EEF2FF' },
    backgroundGlowTop: { position: 'absolute', top: -120, right: -80, width: 240, height: 240, borderRadius: 999, backgroundColor: 'rgba(59,130,246,0.18)' },
    backgroundGlowBottom: { position: 'absolute', bottom: -100, left: -60, width: 220, height: 220, borderRadius: 999, backgroundColor: 'rgba(14,165,233,0.12)' },
    shell: { flex: 1, paddingHorizontal: 16, gap: 12, paddingTop: 8 },
    scrollContent: { paddingBottom: 110, gap: 12 },
    authContent: { padding: 20, gap: 16 },
    hero: { paddingVertical: 16, gap: 6 },
    brand: { fontSize: 18, fontWeight: '800', color: '#0F172A', letterSpacing: 0.6 },
    heroTitle: { fontSize: 28, fontWeight: '800', color: '#0F172A' },
    headerCard: { backgroundColor: '#0F172A', borderRadius: 26, padding: 18, gap: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    headerText: { color: 'white', fontSize: 22, fontWeight: '800', marginTop: 2 },
    subtle: { color: '#64748B' },
    subtleLight: { color: 'rgba(255,255,255,0.82)' },
    tabBar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    tabButton: { paddingVertical: 10, paddingHorizontal: 14, backgroundColor: '#E2E8F0', borderRadius: 999 },
    tabButtonActive: { backgroundColor: '#0F172A' },
    tabButtonText: { color: '#0F172A', fontWeight: '700', fontSize: 12 },
    tabButtonTextActive: { color: 'white' },
    input: { backgroundColor: 'white', borderRadius: 16, paddingHorizontal: 14, paddingVertical: 14, borderWidth: 1, borderColor: '#E2E8F0' },
    card: { backgroundColor: 'white', borderRadius: 24, padding: 16, gap: 12, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#0F172A', shadowOpacity: 0.06, shadowRadius: 16, shadowOffset: { width: 0, height: 10 }, elevation: 2 },
    heroCard: { backgroundColor: '#2563EB', borderRadius: 28, padding: 18, gap: 16, shadowColor: '#2563EB', shadowOpacity: 0.25, shadowRadius: 18, shadowOffset: { width: 0, height: 12 }, elevation: 4 },
    pillButton: { backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
    pillButtonText: { color: 'white', fontWeight: '800', fontSize: 12 },
    cardTitle: { fontSize: 16, fontWeight: '800', color: '#0F172A' },
    sectionStack: { gap: 12 },
    sectionLabel: { color: '#64748B', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.6 },
    sectionLabelLight: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.8 },
    sectionTitle: { fontSize: 24, fontWeight: '800', color: '#0F172A' },
    sectionTitleLight: { fontSize: 24, fontWeight: '800', color: 'white' },
    bigNumber: { fontSize: 34, fontWeight: '900', color: '#0F172A' },
    grid2: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
    statCard: { width: '48%', backgroundColor: 'white', borderRadius: 20, padding: 16, gap: 8, borderWidth: 1, borderColor: '#E2E8F0', shadowColor: '#0F172A', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 8 }, elevation: 1 },
    statValue: { fontSize: 20, fontWeight: '800', color: '#0F172A' },
    linkText: { color: '#2563EB', fontWeight: '700' },
    primaryButton: { backgroundColor: '#0F172A', paddingVertical: 14, borderRadius: 16, alignItems: 'center' },
    primaryButtonText: { color: 'white', fontWeight: '800' },
    logoutButton: { backgroundColor: '#B91C1C' },
    error: { color: '#B91C1C', fontWeight: '600' },
    segmentRow: { flexDirection: 'row', gap: 10 },
    segmentButton: { flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1, borderColor: '#E2E8F0', alignItems: 'center' },
    segmentButtonActive: { backgroundColor: '#0F172A', borderColor: '#0F172A' },
    segmentButtonText: { fontWeight: '700', color: '#0F172A' },
    segmentButtonTextActive: { color: 'white' },
    chip: { backgroundColor: '#E0F2FE', borderRadius: 999, paddingVertical: 12, alignItems: 'center' },
    chipText: { color: '#0369A1', fontWeight: '800' },
    listText: { color: '#334155', marginTop: 4 },
    heroMetricsRow: { flexDirection: 'row', gap: 12 },
    heroMetric: { flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 18, padding: 14, gap: 4 },
    heroMetricValue: { color: 'white', fontSize: 22, fontWeight: '900' },
    heroMetricLabel: { color: 'rgba(255,255,255,0.78)', fontSize: 12, fontWeight: '700' },
    inlineMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 2 },
    inlineMetaLabel: { fontSize: 12, color: '#64748B', fontWeight: '700' },
    inlineMetaValue: { fontSize: 18, color: '#0F172A', fontWeight: '900', marginTop: 2 },
    progressGroup: { gap: 8 },
    progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    progressLabel: { fontSize: 14, color: '#0F172A', fontWeight: '700' },
    progressValue: { fontSize: 14, color: '#2563EB', fontWeight: '800' },
    progressTrack: { height: 10, borderRadius: 999, backgroundColor: '#E2E8F0', overflow: 'hidden' },
    progressFill: { height: '100%', borderRadius: 999, backgroundColor: '#2563EB' },
    bottomNavWrap: { position: 'absolute', left: 12, right: 12, bottom: 14 },
    bottomNav: { backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 26, paddingVertical: 10, paddingHorizontal: 8, flexDirection: 'row', justifyContent: 'space-between', borderWidth: 1, borderColor: 'rgba(148,163,184,0.28)', shadowColor: '#0F172A', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: { width: 0, height: 10 }, elevation: 8 },
    bottomNavItem: { flex: 1, alignItems: 'center', gap: 5 },
    bottomNavIcon: { width: 34, height: 34, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: 'transparent' },
    bottomNavIconActive: { backgroundColor: '#0F172A' },
    bottomNavIconText: { color: '#475569', fontSize: 14, fontWeight: '900' },
    bottomNavIconTextActive: { color: 'white' },
    bottomNavLabel: { fontSize: 11, color: '#64748B', fontWeight: '700' },
    bottomNavLabelActive: { color: '#0F172A' },
    profilePillRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
    profilePill: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 18, padding: 12, borderWidth: 1, borderColor: '#E2E8F0' },
    profilePillLabel: { color: '#64748B', fontSize: 12, fontWeight: '700' },
    profilePillValue: { color: '#0F172A', fontSize: 16, fontWeight: '900', marginTop: 2 },
})
