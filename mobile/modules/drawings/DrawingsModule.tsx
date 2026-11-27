import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { apiFetch } from '../../services/api';
import { ExactScalePlanCanvas, WallShape } from '../../components/ExactScalePlanCanvas';

export function DrawingsModule({ siteId }: { siteId: number }) {
  const [drawings, setDrawings] = useState<any[]>([]);
  const [selectedDrawingId, setSelectedDrawingId] = useState<number | null>(null);
  const [walls, setWalls] = useState<WallShape[]>([]);
  const [wallCode, setWallCode] = useState('W-109');
  const [lengthFt, setLengthFt] = useState('18');
  const [thicknessIn, setThicknessIn] = useState('9');
  const [draftPoints, setDraftPoints] = useState<Array<{ x: number; y: number }>>([
    { x: 140, y: 140 },
    { x: 420, y: 140 },
    { x: 420, y: 158 },
    { x: 140, y: 158 },
  ]);

  const loadWalls = (dId: number) => {
    apiFetch<{ walls: WallShape[] }>(`/sites/${siteId}/drawings/${dId}/walls`).then((r) => setWalls(r.walls));
  };

  useEffect(() => {
    if (!siteId) return;
    apiFetch<{ drawings: any[] }>(`/sites/${siteId}/drawings`).then((r) => {
      setDrawings(r.drawings);
      if (r.drawings[0]) {
        setSelectedDrawingId(r.drawings[0].id);
        loadWalls(r.drawings[0].id);
      } else {
        setSelectedDrawingId(null);
        setWalls([]);
      }
    });
  }, [siteId]);

  const handleSaveWall = async () => {
    if (!selectedDrawingId || draftPoints.length < 3 || !wallCode.trim()) return;
    await apiFetch(`/sites/${siteId}/drawings/${selectedDrawingId}/walls`, {
      method: 'POST',
      body: JSON.stringify({
        wallCode: wallCode.trim(),
        wallName: `${wallCode.trim()} (${thicknessIn}")`,
        lengthFt: Number(lengthFt),
        thicknessIn: Number(thicknessIn),
        targetHeightFt: 9,
        polygon: draftPoints,
      }),
    });
    setDraftPoints([]);
    loadWalls(selectedDrawingId);
  };

  const activeDrawing = drawings.find((d) => d.id === selectedDrawingId) || drawings[0];

  return (
    <View>
      <Text style={styles.title}>Floor Plans & Wall Polygon Mapping</Text>
      {activeDrawing ? (
        <ExactScalePlanCanvas
          drawingName={activeDrawing.name}
          pageWidth={activeDrawing.pageWidth}
          pageHeight={activeDrawing.pageHeight}
          walls={walls}
          selectedWallId={null}
          completedWallIds={[]}
          onSelectWall={() => {}}
          draftPoints={draftPoints}
          onAddDraftPoint={(pt) => setDraftPoints((prev) => [...prev, pt])}
        />
      ) : (
        <Text style={styles.sub}>No drawings uploaded for this site yet.</Text>
      )}

      <View style={styles.card}>
        <Text style={styles.bold}>Map Wall Polygon & Dimensions</Text>
        <TextInput style={styles.input} value={wallCode} onChangeText={setWallCode} placeholder="Wall Code (e.g. W-109)" />
        <TextInput style={styles.input} value={lengthFt} onChangeText={setLengthFt} keyboardType="numeric" placeholder="Length (ft)" />
        <TextInput style={styles.input} value={thicknessIn} onChangeText={setThicknessIn} keyboardType="numeric" placeholder="Thickness (inches: 4, 6, 9)" />
        <View style={styles.btnRow}>
          <TouchableOpacity style={styles.clearBtn} onPress={() => setDraftPoints([])}>
            <Text style={styles.btnText}>Clear Points</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.saveBtn} onPress={handleSaveWall}>
            <Text style={styles.btnText}>Save Wall</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  sub: { color: '#64748b', marginBottom: 12 },
  card: { backgroundColor: '#fff', padding: 14, borderRadius: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  bold: { fontWeight: '700', fontSize: 14, color: '#0f172a' },
  input: { borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 8, padding: 10, marginTop: 8, fontSize: 13 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 10 },
  clearBtn: { flex: 1, backgroundColor: '#64748b', padding: 12, borderRadius: 8, alignItems: 'center' },
  saveBtn: { flex: 1, backgroundColor: '#1d4ed8', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#fff', fontWeight: '700' },
});
