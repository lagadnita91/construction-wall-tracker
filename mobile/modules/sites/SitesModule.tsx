import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';

export function SitesModule({ role, onSitesChanged }: { role: 'ADMIN' | 'SUPERVISOR'; onSitesChanged: () => void }) {
  const [sites, setSites] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [address, setAddress] = useState('');
  const [msg, setMsg] = useState('');

  const load = () => {
    apiFetch<{ sites: any[] }>('/sites').then((r) => setSites(r.sites));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    if (!name.trim()) return;
    await apiFetch('/sites', {
      method: 'POST',
      body: JSON.stringify({ name, code, address }),
    });
    setName('');
    setCode('');
    setAddress('');
    setMsg('New site created!');
    load();
    onSitesChanged();
  };

  return (
    <View>
      <Text style={styles.title}>Sites & Scope</Text>
      {msg ? <Text style={styles.msg}>{msg}</Text> : null}

      {role === 'ADMIN' && (
        <View style={styles.card}>
          <Text style={styles.bold}>Add Construction Site</Text>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Site Name (e.g. Site 4 - Green View)" />
          <TextInput style={styles.input} value={code} onChangeText={setCode} placeholder="Site Code (e.g. SITE-04)" />
          <TextInput style={styles.input} value={address} onChangeText={setAddress} placeholder="Address" />
          <TouchableOpacity style={styles.btn} onPress={handleCreate}>
            <Text style={styles.btnText}>Create Site</Text>
          </TouchableOpacity>
        </View>
      )}

      {sites.map((s) => (
        <View key={s.id} style={styles.itemCard}>
          <Text style={styles.bold}>{s.code} • {s.name}</Text>
          <Text style={styles.sub}>{s.address || 'No address'} • Reminder: {s.dailyReminderTime}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  msg: { backgroundColor: '#dcfce7', color: '#166534', padding: 10, borderRadius: 8, marginBottom: 10 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, marginBottom: 12, borderWidth: 1, borderColor: '#e2e8f0' },
  itemCard: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#e2e8f0' },
  bold: { fontWeight: '700', fontSize: 14, color: '#0f172a' },
  sub: { fontSize: 12, color: '#64748b', marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, marginTop: 8, fontSize: 13 },
  btn: { backgroundColor: '#1d4ed8', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontWeight: '700' },
});
