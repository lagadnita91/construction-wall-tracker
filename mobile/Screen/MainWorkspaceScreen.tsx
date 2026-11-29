import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../services/api';
import { SiteHeaderBar, SiteItem } from '../components/SiteHeaderBar';
import type { MobileUser } from './LoginScreen';
import { DashboardModule } from '../modules/dashboard/DashboardModule';
import { WallProgressModule } from '../modules/wall-progress/WallProgressModule';
import { AttendanceModule } from '../modules/attendance/AttendanceModule';
import { ReportsModule } from '../modules/reports/ReportsModule';
import { SitesModule } from '../modules/sites/SitesModule';
import { WorkersModule } from '../modules/workers/WorkersModule';
import { DrawingsModule } from '../modules/drawings/DrawingsModule';

type TabKey = 'PROGRESS' | 'ATTENDANCE' | 'REPORTS' | 'DASHBOARD' | 'DRAWINGS' | 'WORKERS' | 'SITES';

export function MainWorkspaceScreen({ user, onLogout }: { user: MobileUser; onLogout: () => void }) {
  const [sites, setSites] = useState<SiteItem[]>([]);
  const [selectedSiteId, setSelectedSiteId] = useState<number>(0);
  const [tab, setTab] = useState<TabKey>('PROGRESS');

  const fetchSites = () => {
    apiFetch<{ sites: SiteItem[] }>('/sites').then((r) => {
      setSites(r.sites);
      if (r.sites[0] && !selectedSiteId) setSelectedSiteId(r.sites[0].id);
    });
  };

  useEffect(() => {
    fetchSites();
  }, []);

  return (
    <View style={styles.flex}>
      <SiteHeaderBar
        sites={sites}
        selectedSiteId={selectedSiteId}
        onSelectSite={setSelectedSiteId}
        userName={user.name}
        role={user.role}
        onLogout={onLogout}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsBar}>
        {(
          [
            { k: 'PROGRESS', l: 'Wall Progress' },
            { k: 'ATTENDANCE', l: 'Attendance' },
            { k: 'REPORTS', l: 'WhatsApp' },
            { k: 'DASHBOARD', l: 'KPIs' },
            { k: 'DRAWINGS', l: 'Plan Map' },
            { k: 'WORKERS', l: 'Staff' },
            { k: 'SITES', l: 'Sites' },
          ] as const
        ).map((t) => (
          <TouchableOpacity
            key={t.k}
            style={[styles.tab, tab === t.k && styles.tabActive]}
            onPress={() => setTab(t.k)}
          >
            <Text style={[styles.tabText, tab === t.k && styles.tabTextActive]}>{t.l}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <ScrollView style={styles.body}>
        {tab === 'PROGRESS' && <WallProgressModule siteId={selectedSiteId} />}
        {tab === 'ATTENDANCE' && <AttendanceModule siteId={selectedSiteId} />}
        {tab === 'REPORTS' && <ReportsModule siteId={selectedSiteId} />}
        {tab === 'DASHBOARD' && <DashboardModule siteId={selectedSiteId} role={user.role} />}
        {tab === 'DRAWINGS' && <DrawingsModule siteId={selectedSiteId} />}
        {tab === 'WORKERS' && <WorkersModule siteId={selectedSiteId} />}
        {tab === 'SITES' && <SitesModule role={user.role} onSitesChanged={fetchSites} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f1f5f9' },
  tabsBar: { maxHeight: 46, backgroundColor: '#fff', borderBottomWidth: 1, borderColor: '#e2e8f0' },
  tab: { paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center' },
  tabActive: { borderBottomWidth: 3, borderBottomColor: '#2563eb' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#64748b' },
  tabTextActive: { color: '#2563eb' },
  body: { flex: 1, padding: 14 },
});
