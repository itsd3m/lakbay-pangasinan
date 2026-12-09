import { router, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, CalendarDays, Clock, Lightbulb, Map, MessageCircleQuestion, Ticket } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CATEGORY_LABELS, mapsPlaceUrl } from '@ph/shared';
import { ApiError } from '../../src/api';
import { Button, CATEGORY_ICONS, CategoryChip, EmptyState, ErrorState, HeartButton, Location, SiteImage, Skeleton } from '../../src/components/ui';
import { useSite } from '../../src/queries';
import { cardShadow, colors, font, radii, type } from '../../src/theme';

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: string }) {
  return (
    <View style={styles.fact}>
      <View style={styles.factIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={[type.body, { color: colors.ink, fontSize: 14, lineHeight: 21 }]}>{children}</Text>
      </View>
    </View>
  );
}

export default function SiteScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const insets = useSafeAreaInsets();
  const { data: site, isPending, isError, error, refetch } = useSite(slug);

  const back = (
    <Pressable
      onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      accessibilityRole="button"
      accessibilityLabel="Back"
      hitSlop={8}
      style={[styles.roundBtn, { top: insets.top + 10, left: 16 }]}
    >
      <ArrowLeft size={20} color={colors.ink} />
    </Pressable>
  );

  if (isPending) {
    return (
      <View style={styles.screen}>
        <Skeleton style={{ height: 320, borderRadius: 0 }} />
        <View style={{ padding: 20, gap: 12 }}>
          <Skeleton style={{ height: 28, width: '70%' }} />
          <Skeleton style={{ height: 14, width: '40%' }} />
          <Skeleton style={{ height: 14 }} />
          <Skeleton style={{ height: 14, width: '90%' }} />
        </View>
        {back}
      </View>
    );
  }

  if (isError) {
    return (
      <View style={[styles.screen, { padding: 20, paddingTop: insets.top + 70 }]}>
        {error instanceof ApiError && error.status === 404 ? (
          <EmptyState
            icon={<Map size={26} color={colors.primary} />}
            title="We couldn't find that place"
            message="It may have been renamed or is no longer listed."
            action={<Button title="Back to Explore" onPress={() => router.replace('/')} />}
          />
        ) : (
          <ErrorState message={error.message} onRetry={() => refetch()} />
        )}
        {back}
      </View>
    );
  }

  const Icon = CATEGORY_ICONS[site.category];
  const facts = [
    site.gettingThere && { icon: <Map size={18} color={colors.primary} />, label: 'Directions', text: site.gettingThere },
    site.openingHours && { icon: <Clock size={18} color={colors.primary} />, label: 'Hours', text: site.openingHours },
    site.entranceFee && { icon: <Ticket size={18} color={colors.primary} />, label: 'Fees', text: site.entranceFee },
    site.bestTimeToVisit && { icon: <CalendarDays size={18} color={colors.primary} />, label: 'Best time to visit', text: site.bestTimeToVisit },
  ].filter(Boolean) as Array<{ icon: ReactNode; label: string; text: string }>;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}>
        <View>
          <SiteImage site={site} style={{ height: 320 + insets.top }} />
          <CategoryChip category={site.category} style={{ position: 'absolute', right: 20, bottom: 44 }} />
        </View>
        <View style={styles.sheet}>
          <View style={styles.catIcon}>
            <Icon size={24} color="#fff" />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <Text style={type.eyebrow}>{CATEGORY_LABELS[site.category]} site</Text>
              <Text style={[type.title, { fontSize: 26, lineHeight: 31, marginTop: 4 }]} accessibilityRole="header">
                {site.name}
              </Text>
              <Location style={{ marginTop: 6 }}>{site.address ?? `${site.town}, Pangasinan`}</Location>
            </View>
            <HeartButton site={site} size={46} />
          </View>

          <View style={{ marginTop: 18, gap: 12 }}>
            {site.story.split(/\n{2,}/).map((p, i) => (
              <Text key={i} style={[type.body, { fontSize: 15.5, lineHeight: 25 }]}>
                {p}
              </Text>
            ))}
          </View>
          {site.imageCredit ? <Text style={styles.credit}>{site.imageCredit}</Text> : null}

          <Text style={[type.title, { fontSize: 19, marginTop: 28 }]}>Getting there</Text>
          <View style={{ marginTop: 12, gap: 10 }}>
            {facts.length ? (
              facts.map((f) => (
                <Fact key={f.label} icon={f.icon} label={f.label}>
                  {f.text}
                </Fact>
              ))
            ) : (
              <Text style={type.body}>Visitor details are being prepared. Send us a question in the meantime.</Text>
            )}
          </View>

          {site.tips.length > 0 && (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 26 }}>
                <Lightbulb size={19} color={colors.primary} />
                <Text style={[type.title, { fontSize: 19 }]}>Visitor tips</Text>
              </View>
              <View style={{ marginTop: 10, gap: 8 }}>
                {site.tips.map((t) => (
                  <View key={t} style={{ flexDirection: 'row', gap: 10 }}>
                    <View style={styles.dot} />
                    <Text style={[type.body, { flex: 1 }]}>{t}</Text>
                  </View>
                ))}
              </View>
            </>
          )}

          <View style={{ gap: 10, marginTop: 28 }}>
            <Button title="Open in Maps" icon={<Map size={18} color="#fff" />} onPress={() => Linking.openURL(mapsPlaceUrl(site))} />
            <Button
              title="Ask about this place"
              variant="outline"
              icon={<MessageCircleQuestion size={18} color={colors.primary} />}
              onPress={() => router.push({ pathname: '/inquiry', params: { sites: site.slug } })}
            />
          </View>
          <Text style={[type.small, { marginTop: 14, fontSize: 12 }]}>Fees and schedules can change. Please confirm with local offices before you travel.</Text>
        </View>
      </ScrollView>
      {back}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  roundBtn: {
    position: 'absolute',
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    ...cardShadow,
  },
  sheet: {
    marginTop: -28,
    backgroundColor: colors.background,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 20,
    paddingTop: 38,
  },
  catIcon: {
    position: 'absolute',
    top: -28,
    left: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primaryBright,
    borderWidth: 4,
    borderColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  credit: { fontFamily: font.regular, fontSize: 11, color: colors.muted, marginTop: 12 },
  fact: { flexDirection: 'row', gap: 12, padding: 14, backgroundColor: '#fff', borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  factIcon: { width: 38, height: 38, borderRadius: 11, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' },
  factLabel: { fontFamily: font.extrabold, fontSize: 10.5, letterSpacing: 1.4, textTransform: 'uppercase', color: colors.muted, marginBottom: 2 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primaryBright, marginTop: 9 },
});
