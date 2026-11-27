import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';

const WORKER_TYPES = ['MISTRI', 'BIGARI', 'BAI', 'HELPER', 'OTHER'] as const;

export function WorkersModule({ siteId }: { siteId: number }) {
  const [workers, setWorkers] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [workerType, setWorkerType] = useState<string>('MISTRI');
  const [dailyWage, setDailyWage] = useState('950');

  const load = () => {
    if (!siteId) return;
    apiFetch<{ workers: any[] }>(`/sites/${siteId}/workers`).then((r) => setWorkers(r.workers));
  };

  useEffect(() => {
    load();
  }, [siteId]);

  const handleAdd = async () => {
    if (!name.trim()) return;
    await apiFetch(`/sites/${siteId}/workers`, {
      method: 'POST',
      body: JSON.stringify({ name, workerType, dailyWage: Number(dailyWage || 0) }),
    });
    setName('');
    load();
  };

  return (
    <View>
      <Text style={styles.title}>Site Staff & Labour (Mistri / Bigari / Bai)</Text>
      <View style={styles.card}>
        <Text style={styles.bold}>Add Worker to Site #{siteId}</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Worker Name" />
        <View style={styles.typeRow}>
          {WORKER_TYPES.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.chip, workerType === t && styles.chipActive]}
              onPress={() => setWorkerType(t)}
            >
              <Text style={[styles.chipText, workerType === t && styles.chipTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TextInput style={styles.input} value={dailyWage} onChangeText={setDailyWage} keyboardType="numeric" placeholder="Daily Wage" />
        <TouchableOpacity style={styles.btn} onPress={handleAdd}>
          <Text style={styles.btnText}>Add Worker</Text>
        </TouchableOpacity>
      </View>

      {workers.map((w) => (
        <View key={w.id} style={styles.row}>
          <Text style={styles.bold}>{w.name}</Text>
          <Text style={styles.badge}>{w.workerType} • ₹{w.dailyWage}/day</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  bold: { fontWeight: '700', fontSize: 14, color: '#0f172a' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, marginTop: 8, fontSize: 13 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  chip: { backgroundColor: '#f1f5f9', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  chipActive: { backgroundColor: '#2563eb' },
  chipText: { fontSize: 12, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#fff' },
  btn: { backgroundColor: '#15803d', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700' },
  row: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between' },
  badge: { fontSize: 12, color: '#475569', fontWeight: '600' },
});
