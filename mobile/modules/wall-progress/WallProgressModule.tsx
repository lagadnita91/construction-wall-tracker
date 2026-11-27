import React, { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';
import { ExactScalePlanCanvas, WallShape } from '../../components/ExactScalePlanCanvas';

const MILESTONES = [
  { key: 'UP_TO_3_FT', label: 'Up to 3 ft' },
  { key: 'UP_TO_5_FT', label: 'Up to 5 ft' },
  { key: 'UP_TO_9_FT', label: 'Up to 9 ft' },
] as const;

export function WallProgressModule({ siteId }: { siteId: number }) {
  const [workers, setWorkers] = useState<any[]>([]);
  const [drawings, setDrawings] = useState<any[]>([]);
  const [walls, setWalls] = useState<WallShape[]>([]);
  const [entries, setEntries] = useState<any[]>([]);

  // Locked step state: Mistri -> Wall -> Milestone -> Helper -> Auto-Calc & Save
  const [mistriId, setMistriId] = useState<number | null>(null);
  const [selectedWall, setSelectedWall] = useState<WallShape | null>(null);
  const [milestone, setMilestone] = useState<string>('');
  const [helperId, setHelperId] = useState<number | null>(null);
  const [calc, setCalc] = useState<any>(null);
  const [waLink, setWaLink] = useState<string>('');
  const [msg, setMsg] = useState<string>('');

  const mistris = workers.filter((w) => w.workerType === 'MISTRI');
  const helpers = workers.filter((w) => ['BIGARI', 'BAI', 'HELPER'].includes(w.workerType));

  useEffect(() => {
    if (!siteId) return;
    setMistriId(null);
    setSelectedWall(null);
    setMilestone('');
    setHelperId(null);
    setCalc(null);

    apiFetch<{ workers: any[] }>(`/sites/${siteId}/workers`).then((r) => setWorkers(r.workers));
    apiFetch<{ drawings: any[] }>(`/sites/${siteId}/drawings`).then((r) => {
      setDrawings(r.drawings);
      if (r.drawings[0]) {
        apiFetch<{ walls: WallShape[] }>(`/sites/${siteId}/drawings/${r.drawings[0].id}/walls`).then((wr) =>
          setWalls(wr.walls)
        );
      } else {
        setWalls([]);
      }
    });
    apiFetch<{ entries: any[] }>(`/sites/${siteId}/progress`).then((r) => setEntries(r.entries));
  }, [siteId]);

  useEffect(() => {
    if (!siteId || !selectedWall || !milestone) {
      setCalc(null);
      return;
    }
    apiFetch<{ calculation: any }>(`/sites/${siteId}/progress/preview`, {
      method: 'POST',
      body: JSON.stringify({ wallId: selectedWall.id, milestoneLabel: milestone }),
    }).then((r) => setCalc(r.calculation));
  }, [siteId, selectedWall, milestone]);

  const handleSave = async () => {
    if (!drawings[0] || !selectedWall || !mistriId || !milestone) return;
    const res = await apiFetch<{ whatsapp: { deepLinkUrl: string } }>(`/sites/${siteId}/progress`, {
      method: 'POST',
      body: JSON.stringify({
        drawingId: drawings[0].id,
        wallId: selectedWall.id,
        mistriId,
        helperId,
        milestoneLabel: milestone,
      }),
    });
    setWaLink(res.whatsapp.deepLinkUrl);
    setMsg('Saved & synced! Ready to share on WhatsApp.');
    setSelectedWall(null);
    setMilestone('');
    setHelperId(null);
    setCalc(null);
    const updated = await apiFetch<{ entries: any[] }>(`/sites/${siteId}/progress`);
    setEntries(updated.entries);
  };

  return (
    <View>
      {drawings[0] && (
        <ExactScalePlanCanvas
          drawingName={drawings[0].name}
          pageWidth={drawings[0].pageWidth}
          pageHeight={drawings[0].pageHeight}
          walls={walls}
          selectedWallId={selectedWall?.id || null}
          completedWallIds={entries.map((e) => e.wallId)}
          onSelectWall={(w) => {
            if (!mistriId) {
              setMsg('Step 1 Locked: Select Mistri first.');
              return;
            }
            setMsg('');
            setSelectedWall(w);
          }}
        />
      )}

      {msg ? <Text style={styles.banner}>{msg}</Text> : null}

      {/* Step 1: Mistri */}
      <View style={styles.step}>
        <Text style={styles.stepTitle}>Step 1: Select Mistri</Text>
        <View style={styles.rowWrap}>
          {mistris.map((m) => (
            <TouchableOpacity
              key={m.id}
              style={[styles.choice, mistriId === m.id && styles.choiceActive]}
              onPress={() => setMistriId(m.id)}
            >
              <Text style={[styles.choiceText, mistriId === m.id && styles.choiceTextActive]}>{m.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Step 2: Wall */}
      <View style={[styles.step, !mistriId && styles.locked]}>
        <Text style={styles.stepTitle}>
          Step 2: Wall {selectedWall ? `(${selectedWall.wallCode} • ${selectedWall.lengthFt}ft × ${selectedWall.thicknessIn}")` : '(Tap plan or pick)'}
        </Text>
        <View style={styles.rowWrap}>
          {walls.map((w) => (
            <TouchableOpacity
              key={w.id}
              disabled={!mistriId}
              style={[styles.choice, selectedWall?.id === w.id && styles.choiceActive]}
              onPress={() => setSelectedWall(w)}
            >
              <Text style={[styles.choiceText, selectedWall?.id === w.id && styles.choiceTextActive]}>{w.wallCode}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Step 3: Height Milestone */}
      <View style={[styles.step, !selectedWall && styles.locked]}>
        <Text style={styles.stepTitle}>Step 3: Height Milestone</Text>
        <View style={styles.rowWrap}>
          {MILESTONES.map((ms) => (
            <TouchableOpacity
              key={ms.key}
              disabled={!selectedWall}
              style={[styles.choice, milestone === ms.key && styles.choiceActive]}
              onPress={() => setMilestone(ms.key)}
            >
              <Text style={[styles.choiceText, milestone === ms.key && styles.choiceTextActive]}>{ms.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Step 4: Helper / Labour */}
      <View style={[styles.step, !milestone && styles.locked]}>
        <Text style={styles.stepTitle}>Step 4: Select Bigari / Bai</Text>
        <View style={styles.rowWrap}>
          {helpers.map((h) => (
            <TouchableOpacity
              key={h.id}
              disabled={!milestone}
              style={[styles.choice, helperId === h.id && styles.choiceActive]}
              onPress={() => setHelperId(h.id)}
            >
              <Text style={[styles.choiceText, helperId === h.id && styles.choiceTextActive]}>{h.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Step 5: Auto-Calc & Save */}
      {calc && (
        <View style={styles.calcCard}>
          <Text style={styles.stepTitle}>Auto-Calculated Output</Text>
          <Text>Dimensions: {calc.lengthFt}' × {calc.completedHeightFt}' × {calc.thicknessIn}"</Text>
          <Text>Area: {calc.areaSqft} Sq.Ft. | Brass: {calc.brass} Brass</Text>
          <Text>Estimated Bricks: {calc.estimatedBricks} Bricks</Text>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveText}>Confirm & Save Wall Log</Text>
          </TouchableOpacity>
        </View>
      )}

      {waLink ? (
        <TouchableOpacity style={styles.waBtn} onPress={() => Linking.openURL(waLink)}>
          <Text style={styles.saveText}>Share Daily Report on WhatsApp</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: { backgroundColor: '#dbeafe', color: '#1e3a8a', padding: 10, borderRadius: 8, marginBottom: 10, fontWeight: '600' },
  step: { backgroundColor: '#fff', padding: 12, borderRadius: 10, marginBottom: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  locked: { opacity: 0.45 },
  stepTitle: { fontWeight: '700', fontSize: 14, marginBottom: 8, color: '#0f172a' },
  rowWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { backgroundColor: '#f1f5f9', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  choiceActive: { backgroundColor: '#2563eb' },
  choiceText: { fontSize: 13, fontWeight: '600', color: '#1e293b' },
  choiceTextActive: { color: '#fff' },
  calcCard: { backgroundColor: '#eff6ff', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#93c5fd', marginBottom: 12 },
  saveBtn: { backgroundColor: '#15803d', padding: 12, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  waBtn: { backgroundColor: '#16a34a', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 16 },
  saveText: { color: '#fff', fontWeight: '700' },
});
