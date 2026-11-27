import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';

export function ReportsModule({ siteId }: { siteId: number }) {
  const [waText, setWaText] = useState('');
  const [waUrl, setWaUrl] = useState('');

  useEffect(() => {
    if (!siteId) return;
    apiFetch<{ whatsapp: { messageText: string; deepLinkUrl: string } }>(`/sites/${siteId}/reports/daily`).then((r) => {
      setWaText(r.whatsapp.messageText);
      setWaUrl(r.whatsapp.deepLinkUrl);
    });
  }, [siteId]);

  return (
    <View>
      <Text style={styles.title}>Daily WhatsApp Summary</Text>
      <View style={styles.card}>
        <Text style={styles.pre}>{waText || 'Loading report...'}</Text>
      </View>
      {waUrl ? (
        <TouchableOpacity style={styles.btn} onPress={() => Linking.openURL(waUrl)}>
          <Text style={styles.btnText}>Send on WhatsApp</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0', marginBottom: 12 },
  pre: { fontSize: 13, color: '#0f172a', lineHeight: 20 },
  btn: { backgroundColor: '#16a34a', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
