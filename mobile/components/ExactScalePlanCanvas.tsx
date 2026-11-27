import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Polygon, Rect, Text as SvgText } from 'react-native-svg';

export interface WallShape {
  id: number;
  wallCode: string;
  wallName: string;
  lengthFt: number;
  thicknessIn: number;
  polygon: Array<{ x: number; y: number }>;
}

interface ExactScalePlanCanvasProps {
  drawingName: string;
  pageWidth: number;
  pageHeight: number;
  walls: WallShape[];
  selectedWallId: number | null;
  completedWallIds: number[];
  onSelectWall: (wall: WallShape) => void;
  draftPoints?: Array<{ x: number; y: number }>;
  onAddDraftPoint?: (pt: { x: number; y: number }) => void;
}

/**
 * Exact 1:1 Aspect-Ratio Plan Canvas for Mobile
 * Scales uniformly without X/Y stretching so wall polygons stay aligned.
 */
export function ExactScalePlanCanvas({
  drawingName,
  pageWidth,
  pageHeight,
  walls,
  selectedWallId,
  completedWallIds,
  onSelectWall,
  draftPoints = [],
  onAddDraftPoint,
}: ExactScalePlanCanvasProps) {
  const [scale, setScale] = useState(0.36);

  const renderW = Math.round(pageWidth * scale);
  const renderH = Math.round(pageHeight * scale);

  const handleSvgPress = (evt: any) => {
    if (!onAddDraftPoint) return;
    const { locationX, locationY } = evt.nativeEvent;
    const x = Math.round(locationX / scale);
    const y = Math.round(locationY / scale);
    onAddDraftPoint({ x, y });
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.title}>{drawingName} (1:1 Locked)</Text>
        <View style={styles.zoomBtns}>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setScale((s) => Math.max(0.25, Number((s - 0.08).toFixed(2))))}
          >
            <Text style={styles.zoomText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.zoomLabel}>{Math.round(scale * 100)}%</Text>
          <TouchableOpacity
            style={styles.zoomBtn}
            onPress={() => setScale((s) => Math.min(1.2, Number((s + 0.08).toFixed(2))))}
          >
            <Text style={styles.zoomText}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator>
        <ScrollView showsVerticalScrollIndicator style={{ maxHeight: 280 }}>
          <View
            style={{
              width: renderW,
              height: renderH,
              backgroundColor: '#f8fafc',
              borderWidth: 1,
              borderColor: '#cbd5e1',
            }}
          >
            <Svg
              width={renderW}
              height={renderH}
              viewBox={`0 0 ${pageWidth} ${pageHeight}`}
              onPress={handleSvgPress}
            >
              <Rect
                x={80}
                y={80}
                width={pageWidth - 160}
                height={pageHeight - 160}
                fill="#ffffff"
                stroke="#334155"
                strokeWidth={4}
              />
              {walls.map((w) => {
                const isSelected = w.id === selectedWallId;
                const isDone = completedWallIds.includes(w.id);
                const pts = w.polygon.map((p) => `${p.x},${p.y}`).join(' ');
                const cx = w.polygon.reduce((a, b) => a + b.x, 0) / Math.max(1, w.polygon.length);
                const cy = w.polygon.reduce((a, b) => a + b.y, 0) / Math.max(1, w.polygon.length);

                return (
                  <React.Fragment key={w.id}>
                    <Polygon
                      points={pts}
                      fill={
                        isSelected
                          ? 'rgba(37,99,235,0.65)'
                          : isDone
                          ? 'rgba(22,163,74,0.5)'
                          : 'rgba(245,158,11,0.45)'
                      }
                      stroke={isSelected ? '#1d4ed8' : isDone ? '#15803d' : '#b45309'}
                      strokeWidth={3}
                      onPress={() => onSelectWall(w)}
                    />
                    <SvgText
                      x={cx}
                      y={cy - 10}
                      fill="#0f172a"
                      fontSize="22"
                      fontWeight="bold"
                      textAnchor="middle"
                    >
                      {w.wallCode} ({w.lengthFt}ft)
                    </SvgText>
                  </React.Fragment>
                );
              })}

              {draftPoints.length >= 3 && (
                <Polygon
                  points={draftPoints.map((p) => `${p.x},${p.y}`).join(' ')}
                  fill="rgba(16,185,129,0.35)"
                  stroke="#059669"
                  strokeWidth={3}
                  strokeDasharray="8,6"
                />
              )}
            </Svg>
          </View>
        </ScrollView>
      </ScrollView>
      <Text style={styles.hint}>
        {onAddDraftPoint
          ? `Tap plan to add wall polygon vertices (${draftPoints.length} points)`
          : 'Tap any wall on the plan to select it'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 14, borderWidth: 1, borderColor: '#e2e8f0' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  title: { fontSize: 14, fontWeight: '700', color: '#0f172a', flex: 1 },
  zoomBtns: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  zoomBtn: { backgroundColor: '#e2e8f0', width: 28, height: 28, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  zoomText: { fontWeight: '700', fontSize: 16 },
  zoomLabel: { fontSize: 12, fontWeight: '700', minWidth: 38, textAlign: 'center' },
  hint: { fontSize: 11, color: '#64748b', marginTop: 6 },
});
