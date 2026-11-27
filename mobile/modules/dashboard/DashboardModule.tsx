import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';

export function DashboardModule({ siteId, role }: { siteId: number; role: 'ADMIN' | 'SUPERVISOR' }) {
  const [report, setReport] = useState<any>(null);
  const [adminKpi, setAdminKpi] = useState<any>(null);
  const [issuedLinks, setIssuedLinks] = useState<any[]>([]);

  useEffect(() => {
    if (!siteId) return;
    apiFetch<{ report: any }>(`/sites/${siteId}/reports/daily`).then((r) => setReport(r.report));
    if (role === 'ADMIN') {
      apiFetch<any>('/dashboard/admin').then(setAdminKpi).catch(() => {});
    }
  }, [siteId, role]);

  const handleGenerateLinks = async () => {
    const res = await apiFetch<{ links: any[] }>('/scheduler/trigger-daily-links', {
      method: 'POST',
      body: JSON.stringify({}),
    });
    setIssuedLinks(res.links);
  };

  if (!report) return <Text style={{ padding: 16 }}>Loading site summary...</Text>;

  return (
    <View>
      {role === 'ADMIN' && adminKpi && (
        <View style={styles.adminBanner}>
          <Text style={styles.bold}>Owner Portfolio KPIs ({adminKpi.totalActiveSites} Active Sites)</Text>
          <Text style={styles.item}>
            Total Staff: {adminKpi.totals.totalWorkers} (Mistri: {adminKpi.totals.totalMistri}, Bigari: {adminKpi.totals.totalBigari}, Bai: {adminKpi.totals.totalBai})
          </Text>
          <Text style={styles.item}>
            Portfolio Today: {adminKpi.totals.totalAreaSqft} Sq.Ft. • {adminKpi.totals.totalBrass} Brass • {adminKpi.totals.totalBricks} Bricks
          </Text>
          <TouchableOpacity style={styles.linkBtn} onPress={handleGenerateLinks}>
            <Text style={styles.linkBtnText}>Generate Daily Supervisor Links</Text>
          </TouchableOpacity>
          {issuedLinks.map((l) => (
            <Text key={l.supervisorId} style={styles.linkItem}>
              • {l.siteName} ({l.supervisorName}): {l.accessUrl}
            </Text>
          ))}
        </View>
      )}

      <Text style={styles.sectionTitle}>Site KPIs & Daily Summary</Text>
      <View style={styles.grid}>
        <View style={styles.box}><Text style={styles.lbl}>Area Completed</Text><Text style={styles.val}>{report.totalAreaSqft} sq.ft</Text></View>
        <View style={styles.box}><Text style={styles.lbl}>Total Brass</Text><Text style={styles.val}>{report.totalBrass}</Text></View>
        <View style={styles.box}><Text style={styles.lbl}>Bricks Req.</Text><Text style={styles.val}>{report.totalBricks}</Text></View>
        <View style={styles.box}><Text style={styles.lbl}>Present Staff</Text><Text style={styles.val}>{report.attendance.present}/{report.attendance.total}</Text></View>
      </View>
      <View style={styles.card}>
        <Text style={styles.bold}>Headcount Breakdown (Present Today)</Text>
        <Text style={styles.item}>Mistri: {report.attendance.mistriPresent} • Bigari: {report.attendance.bigariPresent} • Bai/Helper: {report.attendance.baiPresent}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  adminBanner: { backgroundColor: '#eff6ff', borderColor: '#93c5fd', borderWidth: 1, padding: 14, borderRadius: 10, marginBottom: 14 },
  linkBtn: { backgroundColor: '#1d4ed8', padding: 10, borderRadius: 8, marginTop: 10, alignItems: 'center' },
  linkBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  linkItem: { fontSize: 11, color: '#1e3a8a', marginTop: 6 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10, color: '#0f172a' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 12 },
  box: { width: '48%', backgroundColor: '#fff', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  lbl: { fontSize: 11, color: '#64748b', fontWeight: '700' },
  val: { fontSize: 20, fontWeight: '800', color: '#0f172a', marginTop: 4 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  bold: { fontWeight: '700', fontSize: 14 },
  item: { marginTop: 6, color: '#334155', fontSize: 13 },
});
