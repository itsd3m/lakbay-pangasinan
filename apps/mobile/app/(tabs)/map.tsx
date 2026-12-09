import { router } from 'expo-router';
import { LayoutGrid, Route } from 'lucide-react-native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORY_LABELS, CATEGORY_PIN_COLORS, SITE_CATEGORIES, type SiteCategory } from '@ph/shared';
import { imageUri } from '../../src/api';
import { ErrorState } from '../../src/components/ui';
import { useFavorites } from '../../src/favorites';
import { LeafletMap } from '../../src/map/LeafletMap';
import { leafletHtml, type MapPoint } from '../../src/map/leafletHtml';
import { useSites } from '../../src/queries';
import { cardShadow, colors, font, radii } from '../../src/theme';

/** Map tab: every destination with coordinates, filters, and an optional trip route. */
export default function MapScreen() {
  const insets = useSafeAreaInsets();
  const { data, isError, error, refetch } = useSites();
  const { list: trip } = useFavorites();
  const [category, setCategory] = useState<SiteCategory>();
  const [showRoute, setShowRoute] = useState(false);

  const points: MapPoint[] = useMemo(() => {
    const located = (data ?? []).filter((s) => s.latitude != null && s.longitude != null);
    const toPoint = (s: (typeof located)[number], stop?: number): MapPoint => ({
      slug: s.slug,
      name: s.name,
      town: s.town,
      category: s.category,
      latitude: s.latitude!,
      longitude: s.longitude!,
      imageUrl: imageUri(s.imageUrl),
      stop,
    });
    if (showRoute) {
      return trip
        .map((t) => located.find((s) => s.slug === t.slug))
        .filter((s): s is (typeof located)[number] => !!s)
        .map((s, i) => toPoint(s, i + 1));
    }
    return located.filter((s) => !category || s.category === category).map((s) => toPoint(s));
  }, [data, trip, category, showRoute]);

  const html = useMemo(() => leafletHtml(points, showRoute), [points, showRoute]);
  const onOpen = useCallback((slug: string) => router.push({ pathname: '/site/[slug]', params: { slug } }), []);
  const tripCount = trip.length;

  return (
    <View style={styles.screen}>
      {isError ? (
        <View style={{ padding: 20, paddingTop: insets.top + 80 }}>
          <ErrorState message={error.message} onRetry={() => void refetch()} />
        </View>
      ) : (
        <LeafletMap html={html} onOpen={onOpen} />
      )}

      {/* Floating controls */}
      <View style={[styles.controls, { top: insets.top + 10 }]} pointerEvents="box-none">
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 16 }}>
          {[undefined, ...SITE_CATEGORIES].map((c) => {
            const active = c === category && !showRoute;
            return (
              <Pressable
                key={c ?? 'all'}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                onPress={() => {
                  setCategory(c);
                  setShowRoute(false);
                }}
                style={[styles.chip, active && styles.chipActive]}
              >
                {c ? (
                  <View style={[styles.dot, { backgroundColor: CATEGORY_PIN_COLORS[c] }]} />
                ) : (
                  <LayoutGrid size={14} color={active ? '#fff' : colors.body} />
                )}
                <Text style={[styles.chipText, active && { color: '#fff' }]}>{c ? CATEGORY_LABELS[c] : 'Everything'}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.routeCard}>
          <Route size={18} color={colors.goldText} />
          <View style={{ flex: 1 }}>
            <Text style={styles.routeTitle}>Show my trip</Text>
            <Text style={styles.routeSub}>
              {tripCount === 0 ? 'Heart places to plan a route' : `${tripCount} ${tripCount === 1 ? 'stop' : 'stops'}, in your order`}
            </Text>
          </View>
          <Switch
            value={showRoute}
            disabled={tripCount === 0}
            onValueChange={setShowRoute}
            trackColor={{ true: colors.primaryBright, false: colors.borderStrong }}
            thumbColor="#fff"
            accessibilityLabel="Show my trip on the map"
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#e9eef4' },
  controls: { position: 'absolute', left: 0, right: 0, gap: 10 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    backgroundColor: '#fff',
    ...cardShadow,
  },
  chipActive: { backgroundColor: colors.primary },
  chipText: { fontFamily: font.bold, fontSize: 13, color: colors.body },
  dot: { width: 10, height: 10, borderRadius: 5 },
  routeCard: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: 'rgba(255,255,255,0.97)',
    ...cardShadow,
  },
  routeTitle: { fontFamily: font.bold, fontSize: 14, color: colors.ink },
  routeSub: { fontFamily: font.medium, fontSize: 12, color: colors.muted },
});
