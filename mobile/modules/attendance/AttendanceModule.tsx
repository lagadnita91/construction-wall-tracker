import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';

export function AttendanceModule({ siteId }: { siteId: number }) {
  const [roster, setRoster] = useState<Array<{ worker: any; status: 'PRESENT' | 'ABSENT' | null }>>([]);
  const [saved, setSaved] = useState('');

  const load = () => {
    if (!siteId) return;
    apiFetch<{ roster: any[] }>(`/sites/${siteId}/attendance`).then((r) => setRoster(r.roster));
  };

  useEffect(() => {
    load();
  }, [siteId]);

  const toggle = (workerId: number, status: 'PRESENT' | 'ABSENT') => {
    setRoster((prev) => prev.map((item) => (item.worker.id === workerId ? { ...item, status } : item)));
  };

  const handleSave = async () => {
    const entries = roster.filter((r) => r.status).map((r) => ({ workerId: r.worker.id, status: r.status! }));
    await apiFetch(`/sites/${siteId}/attendance`, { method: 'POST', body: JSON.stringify({ entries }) });
    setSaved('Attendance saved & synced!');
    load();
  };

  return (
    <View>
      <Text style={styles.title}>Daily Attendance</Text>
      {saved ? <Text style={styles.msg}>{saved}</Text> : null}
      {roster.map(({ worker, status }) => (
        <View key={worker.id} style={styles.row}>
          <View>
            <Text style={styles.name}>{worker.name}</Text>
            <Text style={styles.type}>{worker.workerType}</Text>
          </View>
          <View style={styles.btns}>
            <TouchableOpacity style={[styles.btn, status === 'PRESENT' && styles.present]} onPress={() => toggle(worker.id, 'PRESENT')}>
              <Text style={styles.btnText}>Present</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.btn, status === 'ABSENT' && styles.absent]} onPress={() => toggle(worker.id, 'ABSENT')}>
              <Text style={styles.btnText}>Absent</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.btnText}>Save Attendance</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  msg: { backgroundColor: '#dcfce7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10 },
  row: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 8, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { fontWeight: '700', fontSize: 14 },
  type: { fontSize: 12, color: '#64748b' },
  btns: { flexDirection: 'row', gap: 8 },
  btn: { backgroundColor: '#64748b', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 },
  present: { backgroundColor: '#15803d' },
  absent: { backgroundColor: '#b91c1c' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 12 },
  saveBtn: { backgroundColor: '#1d4ed8', padding: 14, borderRadius: 8, alignItems: 'center', marginTop: 8 },
});
