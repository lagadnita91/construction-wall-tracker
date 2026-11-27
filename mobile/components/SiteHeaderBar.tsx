import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export interface SiteItem {
  id: number;
  name: string;
  code: string;
}

interface SiteHeaderBarProps {
  sites: SiteItem[];
  selectedSiteId: number;
  onSelectSite: (id: number) => void;
  userName: string;
  role: string;
  onLogout: () => void;
}

export function SiteHeaderBar({
  sites,
  selectedSiteId,
  onSelectSite,
  userName,
  role,
  onLogout,
}: SiteHeaderBarProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View>
          <Text style={styles.title}>BuildTrack Mobile</Text>
          <Text style={styles.sub}>{userName} ({role})</Text>
        </View>
        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.siteLabel}>ACTIVE SITE (ISOLATED SCOPE):</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.siteRow}>
        {sites.map((s) => {
          const active = s.id === selectedSiteId;
          return (
            <TouchableOpacity
              key={s.id}
              style={[styles.siteChip, active && styles.siteChipActive]}
              onPress={() => onSelectSite(s.id)}
            >
              <Text style={[styles.siteChipText, active && styles.siteChipTextActive]}>
                {s.code} • {s.name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: '#0f172a', padding: 14, paddingTop: 42 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { color: '#fff', fontSize: 18, fontWeight: '700' },
  sub: { color: '#94a3b8', fontSize: 12, marginTop: 2 },
  logoutBtn: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  logoutText: { color: '#f8fafc', fontSize: 12, fontWeight: '600' },
  siteLabel: { color: '#38bdf8', fontSize: 11, fontWeight: '700', marginTop: 12, marginBottom: 6 },
  siteRow: { flexDirection: 'row' },
  siteChip: { backgroundColor: '#1e293b', paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20, marginRight: 8 },
  siteChipActive: { backgroundColor: '#2563eb' },
  siteChipText: { color: '#cbd5e1', fontSize: 12, fontWeight: '600' },
  siteChipTextActive: { color: '#fff' },
});
