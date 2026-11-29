
import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { apiFetch, setToken } from '../services/api';

export interface MobileUser {
  userId: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'SUPERVISOR';
  assignedSiteIds: number[];
}

interface LoginScreenProps {
  onAuthenticated: (user: MobileUser) => void;
  onRegister: () => void;
}

export function LoginScreen({
  onAuthenticated,
  onRegister,
}: LoginScreenProps) {
  const [email, setEmail] = useState('admin@construction.in');
  const [password, setPassword] = useState('Admin@1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const selectAccount = (selectedEmail: string, selectedPassword: string) => {
    setEmail(selectedEmail);
    setPassword(selectedPassword);
    setError('');
  };

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Please enter email and password.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await apiFetch<{
        token: string;
        user: MobileUser;
      }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      setToken(res.token);
      onAuthenticated(res.user);

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Login failed. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrap}>
      <View style={styles.card}>

        <Text style={styles.heading}>
          BuildTrack Mobile
        </Text>

        <Text style={styles.sub}>
          Multi-Site Wall Progress & Attendance
        </Text>

        {error ? (
          <Text style={styles.err}>{error}</Text>
        ) : null}

        <Text style={styles.label}>Email Address</Text>

        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="Enter email"
          editable={!loading}
        />

        <Text style={styles.label}>Password</Text>

        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Enter password"
          editable={!loading}
        />

        <TouchableOpacity
          style={[styles.btn, loading && styles.disabledBtn]}
          onPress={handleLogin}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Text>
        </TouchableOpacity>

        {/* QUICK LOGIN SECTION */}

        <View style={styles.quickSection}>
          <Text style={styles.quickTitle}>
            Quick Login (Testing)
          </Text>

          <View style={styles.quickRow}>

            <TouchableOpacity
              style={styles.chip}
              disabled={loading}
              onPress={() =>
                selectAccount(
                  'admin@construction.in',
                  'Admin@1234'
                )
              }
            >
              <Text style={styles.chipText}>Admin</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.chip}
              disabled={loading}
              onPress={() =>
                selectAccount(
                  'sup1@construction.in',
                  'Supervisor@1'
                )
              }
            >
              <Text style={styles.chipText}>Site 1 Sup</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.chip}
              disabled={loading}
              onPress={() =>
                selectAccount(
                  'sup2@construction.in',
                  'Supervisor@2'
                )
              }
            >
              <Text style={styles.chipText}>Site 2 Sup</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.chip}
              disabled={loading}
              onPress={() =>
                selectAccount(
                  'alex12@gmail.com',
                  'Supervisor@3'
                )
              }
            >
              <Text style={styles.chipText}>Site 3 Sup</Text>
            </TouchableOpacity>

          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.registerRow}>
          <Text style={styles.registerText}>
            Don't have an account?
          </Text>

          <TouchableOpacity
            onPress={onRegister}
            disabled={loading}
          >
            <Text style={styles.registerLink}>
              Register
            </Text>
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    backgroundColor: '#0f172a',
    justifyContent: 'center',
    padding: 20,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 22,
  },

  heading: {
    fontSize: 22,
    fontWeight: '800',
    color: '#0f172a',
    marginBottom: 5,
  },

  sub: {
    fontSize: 13,
    color: '#64748b',
    marginBottom: 20,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
    marginBottom: 7,
  },

  err: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: 10,
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
  },

  input: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    padding: 12,
    marginBottom: 14,
    fontSize: 14,
    color: '#0f172a',
  },

  btn: {
    backgroundColor: '#1d4ed8',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 3,
  },

  disabledBtn: {
    opacity: 0.6,
  },

  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },

  quickSection: {
    marginTop: 18,
  },

  quickTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 10,
  },

  quickRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  chip: {
    backgroundColor: '#e8eefc',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 7,
  },

  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1d4ed8',
  },

  divider: {
    height: 1,
    backgroundColor: '#e2e8f0',
    marginTop: 20,
    marginBottom: 17,
  },

  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 5,
  },

  registerText: {
    fontSize: 13,
    color: '#64748b',
  },

  registerLink: {
    fontSize: 14,
    fontWeight: '800',
    color: '#1d4ed8',
  },
});
