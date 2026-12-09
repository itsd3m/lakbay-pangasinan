import { router } from 'expo-router';
import { ArrowDown, ArrowUp, Heart, Map, MessageCircleQuestion, Trash2 } from 'lucide-react-native';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mapsRouteUrl } from '@ph/shared';
import { Button, DisplayTitle, EmptyState, Eyebrow, Location, SiteImage } from '../../src/components/ui';
import { useFavorites } from '../../src/favorites';
import { cardShadow, colors, radii, type } from '../../src/theme';

/** Favorites double as the trip planner: reorder stops, open the route, ask the team. */
export default function FavoritesScreen() {
  const insets = useSafeAreaInsets();
  const { list, move, remove, ready } = useFavorites();
  const routeUrl = mapsRouteUrl(list);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingTop: insets.top + 20, paddingHorizontal: 20, paddingBottom: 32 }}>
      <Eyebrow>Your route</Eyebrow>
      <DisplayTitle lead="My" accent="trip." size={34} style={{ marginTop: 6 }} />
      <Text style={[type.body, { marginTop: 6 }]}>Everything you hearted, in the order you'll visit. Use the arrows to rearrange. Saved on this phone.</Text>

      {ready && list.length === 0 ? (
        <View style={{ marginTop: 24 }}>
          <EmptyState
            icon={<Heart size={26} color={colors.primary} />}
            title="Your trip is empty"
            message="Tap the heart on any place you like and it lands here, ready to turn into a route."
            action={<Button title="Go exploring" onPress={() => router.navigate('/')} />}
          />
        </View>
      ) : (
        <View style={{ marginTop: 20, gap: 12 }}>
          {list.map((site, i) => (
            <Pressable
              key={site.slug}
              onPress={() => router.push({ pathname: '/site/[slug]', params: { slug: site.slug } })}
              accessibilityRole="button"
              accessibilityLabel={`Stop ${i + 1}: ${site.name}. Open details`}
              style={({ pressed }) => [styles.row, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.num}>
                <Text style={styles.numText}>{i + 1}</Text>
              </View>
              <SiteImage site={site} style={{ width: 64, height: 64 }} rounded={12} />
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={type.label} numberOfLines={2}>
                  {site.name}
                </Text>
                <Location>{site.town}</Location>
              </View>
              <View style={styles.actions}>
                <IconAction label={`Move ${site.name} earlier`} disabled={i === 0} onPress={() => move(site.slug, -1)}>
                  <ArrowUp size={17} color={colors.body} />
                </IconAction>
                <IconAction label={`Move ${site.name} later`} disabled={i === list.length - 1} onPress={() => move(site.slug, 1)}>
                  <ArrowDown size={17} color={colors.body} />
                </IconAction>
                <IconAction label={`Remove ${site.name}`} onPress={() => remove(site.slug)}>
                  <Trash2 size={17} color={colors.danger} />
                </IconAction>
              </View>
            </Pressable>
          ))}

          {list.length > 0 && (
            <View style={styles.summary}>
              <Text style={type.heading}>
                {list.length} {list.length === 1 ? 'stop' : 'stops'} planned
              </Text>
              <Text style={[type.small, { marginTop: 4 }]}>Google Maps opens a driving route through your stops in this order.</Text>
              <View style={{ gap: 10, marginTop: 16 }}>
                {routeUrl && (
                  <Button title="Open route in Maps" icon={<Map size={18} color="#fff" />} onPress={() => Linking.openURL(routeUrl)} />
                )}
                <Button
                  title="Ask about these places"
                  variant="outline"
                  icon={<MessageCircleQuestion size={18} color={colors.primary} />}
                  onPress={() => router.push({ pathname: '/inquiry', params: { sites: list.map((s) => s.slug).join(',') } })}
                />
              </View>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

function IconAction({ children, label, onPress, disabled }: { children: React.ReactNode; label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={4}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [styles.iconBtn, pressed && { backgroundColor: colors.primaryTint }, disabled && { opacity: 0.3 }]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  num: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  numText: { color: '#fff', fontWeight: '800', fontSize: 12 },
  actions: { gap: 2 },
  iconBtn: { width: 34, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  summary: { marginTop: 8, padding: 18, borderRadius: radii.xl, backgroundColor: colors.primaryTint, borderWidth: 1, borderColor: colors.border },
});
