import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View, } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { api } from './src/api';
export default function App() {
    const [screen, setScreen] = useState('login');
    const [token, setToken] = useState(null);
    const [session, setSession] = useState(null);
    const [health, setHealth] = useState(null);
    const [booting, setBooting] = useState(true);
    const persistToken = async (nextToken) => {
        if (nextToken) {
            await SecureStore.setItemAsync('fittrack-token', nextToken);
        }
        else {
            await SecureStore.deleteItemAsync('fittrack-token');
        }
    };
    const refreshHealth = async (authToken) => {
        const snapshot = await api.health(authToken);
        setHealth(snapshot);
    };
    const handleAuth = async (result) => {
        setToken(result.token);
        setSession(result);
        setScreen('dashboard');
        await persistToken(result.token);
        await refreshHealth(result.token);
    };
    useEffect(() => {
        const restoreSession = async () => {
            try {
                const savedToken = await SecureStore.getItemAsync('fittrack-token');
                if (!savedToken) {
                    return;
                }
                const { user } = await api.me(savedToken);
                setToken(savedToken);
                setSession({ token: savedToken, user });
                setScreen('dashboard');
                await refreshHealth(savedToken);
            }
            catch {
                await persistToken(null);
            }
            finally {
                setBooting(false);
            }
        };
        restoreSession();
    }, []);
    useEffect(() => {
        if (!token || booting)
            return;
        api.me(token).then(({ user }) => {
            setSession((current) => current ? { ...current, user } : current);
            refreshHealth(token).catch(() => undefined);
        }).catch(() => {
            setToken(null);
            setSession(null);
            setScreen('login');
            persistToken(null).catch(() => undefined);
        });
    }, [booting, token]);
    if (!token || !session) {
        return (_jsx(AuthFlow, { screen: screen, setScreen: setScreen, onAuth: handleAuth, initialEmail: "alex@example.com", initialPassword: "password123", restoring: booting }));
    }
    return (_jsxs(SafeAreaView, { style: styles.container, children: [_jsx(StatusBar, { style: "dark" }), _jsx(View, { style: styles.backgroundGlowTop }), _jsx(View, { style: styles.backgroundGlowBottom }), _jsxs(View, { style: styles.shell, children: [_jsxs(View, { style: styles.headerCard, children: [_jsxs(View, { children: [_jsx(Text, { style: styles.brand, children: "FitTrack" }), _jsxs(Text, { style: styles.headerText, children: ["Xin ch\u00E0o, ", session.user.name] }), _jsx(Text, { style: styles.subtleLight, children: "Theo d\u00F5i BMI, n\u01B0\u1EDBc u\u1ED1ng, m\u1EE5c ti\u00EAu v\u00E0 th\u1ED1ng k\u00EA s\u1EE9c kh\u1ECFe" })] }), _jsx(Pressable, { style: styles.pillButton, onPress: () => setScreen('profile'), children: _jsx(Text, { style: styles.pillButtonText, children: "H\u1ED3 s\u01A1" }) })] }), _jsxs(ScrollView, { contentContainerStyle: styles.scrollContent, showsVerticalScrollIndicator: false, children: [screen === 'dashboard' && _jsx(DashboardScreen, { session: session, health: health, onOpen: (next) => setScreen(next) }), screen === 'bmi' && _jsx(BMIScreen, { session: session, token: token, health: health, onRefresh: () => refreshHealth(token) }), screen === 'water' && _jsx(WaterScreen, { health: health, onRefresh: () => refreshHealth(token), token: token }), screen === 'goals' && _jsx(GoalsScreen, { health: health, onRefresh: () => refreshHealth(token), token: token }), screen === 'statistics' && _jsx(StatisticsScreen, { health: health }), screen === 'profile' && _jsx(ProfileScreen, { session: session, onLogout: async () => { setToken(null); setSession(null); setHealth(null); setScreen('login'); await persistToken(null); } })] }), _jsx(BottomNav, { screen: screen, onChange: (next) => setScreen(next) })] })] }));
}
function AuthFlow({ screen, setScreen, onAuth, initialEmail, initialPassword, restoring, }) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [name, setName] = useState('Alex Johnson');
    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState(initialPassword);
    const [height, setHeight] = useState('175');
    const [weight, setWeight] = useState('72');
    const [targetWeight, setTargetWeight] = useState('68');
    const [age, setAge] = useState('28');
    const [gender, setGender] = useState('male');
    const handleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            onAuth(await api.login({ email, password }));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Đăng nhập thất bại');
        }
        finally {
            setLoading(false);
        }
    };
    const handleRegister = async () => {
        setLoading(true);
        setError('');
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
            }));
        }
        catch (err) {
            setError(err instanceof Error ? err.message : 'Đăng ký thất bại');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs(SafeAreaView, { style: styles.container, children: [_jsx(StatusBar, { style: "dark" }), _jsxs(ScrollView, { contentContainerStyle: styles.authContent, children: [_jsxs(View, { style: styles.hero, children: [_jsx(Text, { style: styles.brand, children: "FitTrack" }), _jsx(Text, { style: styles.heroTitle, children: "Mobile health tracker" }), _jsx(Text, { style: styles.subtle, children: "React Native app k\u1EBFt n\u1ED1i Express API + SQLite" })] }), loading && (_jsxs(View, { style: styles.card, children: [_jsx(ActivityIndicator, {}), _jsx(Text, { style: styles.subtle, children: "\u0110ang kh\u00F4i ph\u1EE5c phi\u00EAn \u0111\u0103ng nh\u1EADp..." })] })), _jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.cardTitle, children: screen === 'login' ? 'Đăng nhập' : 'Tạo tài khoản' }), screen === 'register' && (_jsxs(_Fragment, { children: [_jsx(TextInput, { value: name, onChangeText: setName, placeholder: "H\u1ECD t\u00EAn", style: styles.input }), _jsx(TextInput, { value: height, onChangeText: setHeight, placeholder: "Chi\u1EC1u cao (cm)", keyboardType: "numeric", style: styles.input }), _jsx(TextInput, { value: weight, onChangeText: setWeight, placeholder: "C\u00E2n n\u1EB7ng (kg)", keyboardType: "numeric", style: styles.input }), _jsx(TextInput, { value: targetWeight, onChangeText: setTargetWeight, placeholder: "M\u1EE5c ti\u00EAu c\u00E2n n\u1EB7ng (kg)", keyboardType: "numeric", style: styles.input }), _jsx(TextInput, { value: age, onChangeText: setAge, placeholder: "Tu\u1ED5i", keyboardType: "numeric", style: styles.input }), _jsxs(View, { style: styles.segmentRow, children: [_jsx(SegmentButton, { label: "Nam", active: gender === 'male', onPress: () => setGender('male') }), _jsx(SegmentButton, { label: "N\u1EEF", active: gender === 'female', onPress: () => setGender('female') })] })] })), _jsx(TextInput, { value: email, onChangeText: setEmail, placeholder: "Email", autoCapitalize: "none", style: styles.input }), _jsx(TextInput, { value: password, onChangeText: setPassword, placeholder: "M\u1EADt kh\u1EA9u", secureTextEntry: true, style: styles.input }), !!error && _jsx(Text, { style: styles.error, children: error }), loading && _jsx(ActivityIndicator, {}), _jsx(Pressable, { style: styles.primaryButton, onPress: screen === 'login' ? handleLogin : handleRegister, children: _jsx(Text, { style: styles.primaryButtonText, children: screen === 'login' ? 'Đăng nhập' : 'Đăng ký' }) }), _jsx(Pressable, { onPress: () => setScreen(screen === 'login' ? 'register' : 'login'), children: _jsx(Text, { style: styles.linkText, children: screen === 'login' ? 'Chưa có tài khoản? Đăng ký' : 'Đã có tài khoản? Đăng nhập' }) })] })] })] }));
}
function DashboardScreen({ session, health, onOpen, }) {
    const waterProgress = health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0;
    const calorieProgress = health ? Math.min(100, Math.round((health.dailyCalories / Math.max(health.calorieGoal, 1)) * 100)) : 0;
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.heroCard, children: [_jsx(Text, { style: styles.sectionLabelLight, children: "Today" }), _jsx(Text, { style: styles.sectionTitleLight, children: session.user.name }), _jsx(Text, { style: styles.subtleLight, children: "M\u1EE5c ti\u00EAu h\u00F4m nay: u\u1ED1ng \u0111\u1EE7 n\u01B0\u1EDBc, gi\u1EEF c\u00E2n n\u1EB7ng v\u00E0 theo d\u00F5i ti\u1EBFn \u0111\u1ED9." }), _jsxs(View, { style: styles.heroMetricsRow, children: [_jsxs(View, { style: styles.heroMetric, children: [_jsx(Text, { style: styles.heroMetricValue, children: health?.bmi?.toFixed(1) ?? '--' }), _jsx(Text, { style: styles.heroMetricLabel, children: "BMI" })] }), _jsxs(View, { style: styles.heroMetric, children: [_jsx(Text, { style: styles.heroMetricValue, children: health ? `${health.waterIntake} ml` : '--' }), _jsx(Text, { style: styles.heroMetricLabel, children: "N\u01B0\u1EDBc" })] })] })] }), _jsxs(View, { style: styles.grid2, children: [_jsx(StatCard, { label: "BMI", value: health?.bmi?.toFixed(1) ?? '--', onPress: () => onOpen('bmi') }), _jsx(StatCard, { label: "Water", value: health ? `${health.waterIntake} ml` : '--', onPress: () => onOpen('water') }), _jsx(StatCard, { label: "Calories", value: health ? `${health.dailyCalories}` : '--', onPress: () => onOpen('statistics') }), _jsx(StatCard, { label: "Goals", value: health?.goals?.length?.toString() ?? '--', onPress: () => onOpen('goals') })] }), _jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.cardTitle, children: "Ti\u1EBFn \u0111\u1ED9 h\u00F4m nay" }), _jsx(ProgressRow, { label: "N\u01B0\u1EDBc", value: `${waterProgress}%`, progress: waterProgress }), _jsx(ProgressRow, { label: "Calories", value: `${calorieProgress}%`, progress: calorieProgress }), _jsxs(View, { style: styles.inlineMetaRow, children: [_jsxs(View, { children: [_jsx(Text, { style: styles.inlineMetaLabel, children: "TDEE" }), _jsx(Text, { style: styles.inlineMetaValue, children: health?.tdee ?? '--' })] }), _jsxs(View, { children: [_jsx(Text, { style: styles.inlineMetaLabel, children: "Target" }), _jsxs(Text, { style: styles.inlineMetaValue, children: [health?.targetWeight ?? session.user.targetWeight, " kg"] })] })] })] })] }));
}
function BMIScreen({ session, token, health, onRefresh, }) {
    const [weight, setWeight] = useState(String(session.user.weight));
    const [height, setHeight] = useState(String(session.user.height));
    const [saving, setSaving] = useState(false);
    const bmi = useMemo(() => {
        const h = Number(height);
        const w = Number(weight);
        if (!h || !w)
            return 0;
        const meters = h / 100;
        return Number((w / (meters * meters)).toFixed(1));
    }, [height, weight]);
    const save = async () => {
        setSaving(true);
        try {
            await api.updateMe(token, {
                height: Number(height),
                weight: Number(weight),
            });
            await onRefresh();
        }
        finally {
            setSaving(false);
        }
    };
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.sectionLabel, children: "BMI Calculator" }), _jsx(Text, { style: styles.bigNumber, children: bmi || health?.bmi || '--' }), _jsx(Text, { style: styles.subtle, children: "Ch\u1EC9 s\u1ED1 BMI hi\u1EC7n t\u1EA1i" })] }), _jsxs(View, { style: styles.card, children: [_jsx(TextInput, { value: height, onChangeText: setHeight, keyboardType: "numeric", placeholder: "Chi\u1EC1u cao (cm)", style: styles.input }), _jsx(TextInput, { value: weight, onChangeText: setWeight, keyboardType: "numeric", placeholder: "C\u00E2n n\u1EB7ng (kg)", style: styles.input }), _jsx(Pressable, { style: styles.primaryButton, onPress: save, disabled: saving, children: _jsx(Text, { style: styles.primaryButtonText, children: saving ? 'Đang lưu...' : 'Cập nhật BMI' }) })] })] }));
}
function WaterScreen({ health, onRefresh, token, }) {
    const options = [150, 250, 350, 500];
    const addWater = async (amount) => {
        await api.addWater(token, amount);
        await onRefresh();
    };
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.sectionLabel, children: "Water Tracker" }), _jsxs(Text, { style: styles.bigNumber, children: [health?.waterIntake ?? '--', " ml"] }), _jsxs(Text, { style: styles.subtle, children: ["M\u1EE5c ti\u00EAu ", health?.waterGoal ?? 2500, " ml"] }), _jsx(ProgressRow, { label: "Ho\u00E0n th\u00E0nh", value: `${health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0}%`, progress: health ? Math.min(100, Math.round((health.waterIntake / Math.max(health.waterGoal, 1)) * 100)) : 0 })] }), _jsx(View, { style: styles.grid2, children: options.map((amount) => (_jsx(Pressable, { style: styles.chip, onPress: () => addWater(amount), children: _jsxs(Text, { style: styles.chipText, children: ["+", amount, " ml"] }) }, amount))) })] }));
}
function GoalsScreen({ health, onRefresh, token, }) {
    const [title, setTitle] = useState('Daily Water');
    const [target, setTarget] = useState('2,500 ml');
    const [current, setCurrent] = useState('1950');
    const [max, setMax] = useState('2500');
    const [unit, setUnit] = useState('ml');
    const [saving, setSaving] = useState(false);
    const addGoal = async () => {
        setSaving(true);
        try {
            await api.createGoal(token, {
                title,
                target,
                current: Number(current),
                max: Number(max),
                unit,
            });
            await onRefresh();
        }
        finally {
            setSaving(false);
        }
    };
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.sectionLabel, children: "Goals" }), _jsx(Text, { style: styles.bigNumber, children: health?.goals?.length ?? 0 }), _jsx(Text, { style: styles.subtle, children: "M\u1EE5c ti\u00EAu \u0111ang theo d\u00F5i" })] }), _jsxs(View, { style: styles.card, children: [_jsx(TextInput, { value: title, onChangeText: setTitle, placeholder: "Ti\u00EAu \u0111\u1EC1", style: styles.input }), _jsx(TextInput, { value: target, onChangeText: setTarget, placeholder: "M\u1EE5c ti\u00EAu", style: styles.input }), _jsx(TextInput, { value: current, onChangeText: setCurrent, keyboardType: "numeric", placeholder: "Current", style: styles.input }), _jsx(TextInput, { value: max, onChangeText: setMax, keyboardType: "numeric", placeholder: "Max", style: styles.input }), _jsx(TextInput, { value: unit, onChangeText: setUnit, placeholder: "Unit", style: styles.input }), _jsx(Pressable, { style: styles.primaryButton, onPress: addGoal, disabled: saving, children: _jsx(Text, { style: styles.primaryButtonText, children: saving ? 'Đang lưu...' : 'Thêm goal' }) })] })] }));
}
function StatisticsScreen({ health }) {
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.sectionLabel, children: "Statistics" }), _jsx(Text, { style: styles.bigNumber, children: health?.bmi?.toFixed(1) ?? '--' }), _jsx(Text, { style: styles.subtle, children: "BMI" })] }), _jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.cardTitle, children: "Weight History" }), (health?.weightHistory ?? []).map((item) => (_jsxs(Text, { style: styles.listText, children: [item.date, ": ", item.weight, " kg"] }, `${item.date}-${item.weight}`)))] })] }));
}
function ProfileScreen({ session, onLogout, }) {
    return (_jsxs(View, { style: styles.sectionStack, children: [_jsxs(View, { style: styles.card, children: [_jsx(Text, { style: styles.sectionLabel, children: "Profile" }), _jsx(Text, { style: styles.sectionTitle, children: session.user.name }), _jsx(Text, { style: styles.subtle, children: session.user.email }), _jsxs(View, { style: styles.profilePillRow, children: [_jsxs(View, { style: styles.profilePill, children: [_jsx(Text, { style: styles.profilePillLabel, children: "Height" }), _jsxs(Text, { style: styles.profilePillValue, children: [session.user.height, " cm"] })] }), _jsxs(View, { style: styles.profilePill, children: [_jsx(Text, { style: styles.profilePillLabel, children: "Weight" }), _jsxs(Text, { style: styles.profilePillValue, children: [session.user.weight, " kg"] })] })] }), _jsxs(Text, { style: styles.listText, children: ["Height: ", session.user.height, " cm"] }), _jsxs(Text, { style: styles.listText, children: ["Weight: ", session.user.weight, " kg"] }), _jsxs(Text, { style: styles.listText, children: ["Target: ", session.user.targetWeight, " kg"] })] }), _jsx(Pressable, { style: [styles.primaryButton, styles.logoutButton], onPress: onLogout, children: _jsx(Text, { style: styles.primaryButtonText, children: "\u0110\u0103ng xu\u1EA5t" }) })] }));
}
function TabButton({ label, active, onPress }) {
    return (_jsx(Pressable, { style: [styles.tabButton, active && styles.tabButtonActive], onPress: onPress, children: _jsx(Text, { style: [styles.tabButtonText, active && styles.tabButtonTextActive], children: label }) }));
}
function BottomNav({ screen, onChange }) {
    return (_jsx(View, { style: styles.bottomNavWrap, children: _jsx(View, { style: styles.bottomNav, children: TAB_ITEMS.map((item) => {
                const active = screen === item.key;
                return (_jsxs(Pressable, { style: styles.bottomNavItem, onPress: () => onChange(item.key), children: [_jsx(View, { style: [styles.bottomNavIcon, active && styles.bottomNavIconActive], children: _jsx(Text, { style: [styles.bottomNavIconText, active && styles.bottomNavIconTextActive], children: item.icon }) }), _jsx(Text, { style: [styles.bottomNavLabel, active && styles.bottomNavLabelActive], children: item.label })] }, item.key));
            }) }) }));
}
function SegmentButton({ label, active, onPress }) {
    return (_jsx(Pressable, { style: [styles.segmentButton, active && styles.segmentButtonActive], onPress: onPress, children: _jsx(Text, { style: [styles.segmentButtonText, active && styles.segmentButtonTextActive], children: label }) }));
}
function StatCard({ label, value, onPress }) {
    return (_jsxs(Pressable, { style: styles.statCard, onPress: onPress, children: [_jsx(Text, { style: styles.sectionLabel, children: label }), _jsx(Text, { style: styles.statValue, children: value })] }));
}
function ProgressRow({ label, value, progress }) {
    return (_jsxs(View, { style: styles.progressGroup, children: [_jsxs(View, { style: styles.progressRow, children: [_jsx(Text, { style: styles.progressLabel, children: label }), _jsx(Text, { style: styles.progressValue, children: value })] }), _jsx(View, { style: styles.progressTrack, children: _jsx(View, { style: [styles.progressFill, { width: `${Math.max(4, progress)}%` }] }) })] }));
}
const TAB_ITEMS = [
    { key: 'dashboard', label: 'Home', icon: '⌂' },
    { key: 'bmi', label: 'BMI', icon: '◔' },
    { key: 'water', label: 'Water', icon: '◌' },
    { key: 'goals', label: 'Goals', icon: '◎' },
    { key: 'statistics', label: 'Stats', icon: '▤' },
    { key: 'profile', label: 'Profile', icon: '◉' },
];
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
});
