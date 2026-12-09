import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { SearchX } from 'lucide-react-native';
import { useDeferredValue, useMemo, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORY_LABELS, type Site, type SiteCategory } from '@ph/shared';
import {
  Button,
  CategoryTiles,
  EmptyState,
  ErrorState,
  FeaturedCard,
  LogoMark,
  PlaceRow,
  PlaceRowSkeleton,
  SearchBar,
  SiteImage,
  Skeleton,
} from '../../src/components/ui';
import { useSites } from '../../src/queries';
import { colors, font, type } from '../../src/theme';

const open = (site: Site) => router.push({ pathname: '/site/[slug]', params: { slug: site.slug } });

/**
 * Explore: photo greeting, Featured carousel, category tiles, then every place as a compact row.
 * Searching or picking a category collapses the greeting sections into a results list.
 */
export default function ExploreScreen() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<SiteCategory>();
  const deferredQ = useDeferredValue(q.trim());

  const all = useSites();
  const results = useSites({ q: deferredQ || undefined, category });
  const filtering = Boolean(deferredQ || category);
  const list = (filtering ? results.data : all.data) ?? [];
  const query = filtering ? results : all;

  const featured = useMemo(() => (all.data ?? []).filter((s) => s.isFeatured), [all.data]);
  const counts = useMemo(() => {
    const c: Partial<Record<SiteCategory, number>> = {};
    for (const s of all.data ?? []) c[s.category] = (c[s.category] ?? 0) + 1;
    return c;
  }, [all.data]);
  const cover = featured[0] ?? all.data?.[0];
  const cardWidth = Math.min(width * 0.78, 340);

  const header = (
    <View>
      {/* Photo greeting */}
      <View style={{ height: 300 + insets.top }}>
        {cover ? <SiteImage site={cover} style={StyleSheet.absoluteFill} /> : <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.primary }]} />}
        <LinearGradient
          colors={['rgba(18,28,46,0.55)', 'rgba(30,58,100,0.35)', 'rgba(18,28,46,0.92)']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.heroInner, { paddingTop: insets.top + 12 }]}>
          <View style={styles.brandRow}>
            <LogoMark inverted size={38} />
            <View>
              <Text style={styles.brandTop}>LAKBAY</Text>
              <Text style={styles.brand}>Pangasinan</Text>
            </View>
          </View>
          <View style={{ marginTop: 'auto' }}>
            <Text style={styles.greeting}>Masantos ya agew!</Text>
            <Text style={styles.heroTitle} accessibilityRole="header">
              Where to today?
            </Text>
            <Text style={styles.heroSub}>Islands, lighthouses, old churches and quiet rivers.</Text>
          </View>
        </View>
      </View>

      <View style={styles.searchWrap}>
        <SearchBar value={q} onChange={setQ} />
      </View>

      {!filtering && (
        <>
          <SectionTitle title="Featured" subtitle="Where we'd take you first" />
          {all.isPending ? (
            <View style={{ paddingHorizontal: 20 }}>
              <Skeleton style={{ height: 300, borderRadius: 22 }} />
            </View>
          ) : (
            <FlatList
              horizontal
              data={featured}
              keyExtractor={(s) => s.id}
              showsHorizontalScrollIndicator={false}
              snapToInterval={cardWidth + 14}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: 20, gap: 14 }}
              renderItem={({ item }) => <FeaturedCard site={item} width={cardWidth} onPress={() => open(item)} />}
            />
          )}
        </>
      )}

      <SectionTitle title="Browse by type" />
      <View style={{ paddingHorizontal: 20 }}>
        <CategoryTiles value={category} onChange={setCategory} counts={counts} />
      </View>

      <SectionTitle
        title={filtering ? (category && !deferredQ ? CATEGORY_LABELS[category] : 'Results') : 'All destinations'}
        subtitle={query.isSuccess ? `${list.length} ${list.length === 1 ? 'place' : 'places'}` : undefined}
      />
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={list}
        keyExtractor={(s) => s.id}
        ListHeaderComponent={header}
        contentContainerStyle={{ paddingBottom: 28 }}
        ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        renderItem={({ item }) => (
          <View style={styles.px}>
            <PlaceRow site={item} onPress={() => open(item)} />
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.px}>
            {query.isPending ? (
              <View style={{ gap: 10 }}>
                <PlaceRowSkeleton />
                <PlaceRowSkeleton />
                <PlaceRowSkeleton />
              </View>
            ) : query.isError ? (
              <ErrorState message={query.error.message} onRetry={() => void query.refetch()} />
            ) : (
              <EmptyState
                icon={<SearchX size={26} color={colors.primary} />}
                title={filtering ? 'Nothing matches that' : 'No destinations yet'}
                message={filtering ? 'Try another town or place, or clear the filters.' : 'Please check back soon.'}
                action={
                  filtering ? (
                    <Button
                      title="Clear filters"
                      variant="outline"
                      onPress={() => {
                        setQ('');
                        setCategory(undefined);
                      }}
                    />
                  ) : undefined
                }
              />
            )}
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={all.isRefetching && !all.isPending}
            onRefresh={() => {
              void all.refetch();
              if (filtering) void results.refetch();
            }}
            tintColor="#fff"
            colors={[colors.primary]}
          />
        }
      />
    </View>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.section}>
      <Text style={[type.title, { fontSize: 20 }]} accessibilityRole="header">
        {title}
      </Text>
      {subtitle ? <Text style={[type.small, { marginTop: 2 }]}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  heroInner: { flex: 1, paddingHorizontal: 20, paddingBottom: 44 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandTop: { fontFamily: font.extrabold, fontSize: 10, letterSpacing: 2.2, color: colors.goldLight },
  brand: { fontFamily: font.extrabold, fontSize: 16, color: '#fff', marginTop: 1 },
  greeting: { fontFamily: font.serifItalic, fontSize: 18, color: colors.goldLight },
  heroTitle: { fontFamily: font.extrabold, fontSize: 34, lineHeight: 38, letterSpacing: -1, color: '#fff', marginTop: 2 },
  heroSub: { fontFamily: font.medium, fontSize: 14, color: 'rgba(255,255,255,0.82)', marginTop: 6 },
  searchWrap: { paddingHorizontal: 20, marginTop: -26 },
  section: { paddingHorizontal: 20, marginTop: 26, marginBottom: 12 },
  px: { paddingHorizontal: 20 },
});
