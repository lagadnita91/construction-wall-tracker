import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { apiFetch, setToken } from '../services/api';

export interface MobileUser {
  userId: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'SUPERVISOR';
  assignedSiteIds: number[];
}

export function LoginScreen({ onAuthenticated }: { onAuthenticated: (u: MobileUser) => void }) {
  const [email, setEmail] = useState('admin@construction.in');
  const [password, setPassword] = useState('Admin@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ token: string; user: MobileUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      setToken(res.token);
      onAuthenticated(res.user);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>
        <Text style={styles.heading}>BuildTrack Mobile</Text>
        <Text style={styles.sub}>Multi-Site Wall Progress & Attendance</Text>

        {error ? <Text style={styles.err}>{error}</Text> : null}

        <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" placeholder="Email" />
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="Password" />

        <TouchableOpacity style={styles.btn} onPress={handleLogin} disabled={loading}>
          <Text style={styles.btnText}>{loading ? 'Signing in...' : 'Sign In'}</Text>
        </TouchableOpacity>

        <View style={styles.quickRow}>
          <TouchableOpacity style={styles.chip} onPress={() => setEmail('admin@construction.in')}>
            <Text style={styles.chipText}>Admin</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip} onPress={() => setEmail('sup1@construction.in')}>
            <Text style={styles.chipText}>Site 1 Sup</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.chip} onPress={() => setEmail('sup2@construction.in')}>
            <Text style={styles.chipText}>Site 2 Sup</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0f172a', justifyContent: 'center', padding: 20 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 22 },
  heading: { fontSize: 22, fontWeight: '800', color: '#0f172a' },
  sub: { fontSize: 13, color: '#64748b', marginBottom: 16 },
  err: { backgroundColor: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, marginBottom: 12 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 12, marginBottom: 12, fontSize: 14 },
  btn: { backgroundColor: '#1d4ed8', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  chip: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  chipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
});
