import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Church, Heart, Landmark, MapPin, RotateCw, Search, Trees, X, type LucideIcon } from 'lucide-react-native';
import { useEffect, useRef, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { CATEGORY_LABELS, SITE_CATEGORIES, type Site, type SiteCategory, type SiteSnapshot } from '@ph/shared';
import { imageUri } from '../api';
import { useFavorites } from '../favorites';
import { cardShadow, colors, font, HIT, radii, type } from '../theme';

const tap = () => {
  if (Platform.OS !== 'web') void Haptics.selectionAsync().catch(() => {});
};

export const CATEGORY_ICONS: Record<SiteCategory, LucideIcon> = { HISTORICAL: Landmark, RELIGIOUS: Church, NATURAL: Trees };

export function tagLine(site: Pick<Site, 'tags' | 'category'>) {
  return (site.tags.length ? site.tags : [CATEGORY_LABELS[site.category]]).join(' • ');
}

// ---------- Brand ----------
/** Lighthouse mark (Cape Bolinao) — same drawing as the website logo and app icon. */
export function LogoMark({ size = 40, inverted }: { size?: number; inverted?: boolean }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: inverted ? 'rgba(255,255,255,0.14)' : colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Svg width={size * 0.8} height={size * 0.8} viewBox="0 0 64 64">
        <Path d="M24 19.5 15.5 16M24 23l-8.5 2.5M40 19.5l8.5-3.5M40 23l8.5 2.5" stroke={colors.goldLight} strokeWidth={2.6} strokeLinecap="round" />
        <Path d="M26.5 18.5 32 12l5.5 6.5z" fill="#fff" />
        <Rect x={28} y={18.5} width={8} height={6} rx={1} fill={colors.goldLight} />
        <Path d="M28.6 24.5h6.8l2.2 23.5H26.4z" fill="#fff" />
        <Path d="M27.9 32.2h8.2l.4 4.2h-9z" fill={colors.primary} />
        <Path d="M13 53.5c3-2.4 6-2.4 9 0s6 2.4 9 0 6-2.4 9 0 6 2.4 9 0" fill="none" stroke="#fff" strokeWidth={2.6} strokeLinecap="round" />
      </Svg>
    </View>
  );
}

export function Eyebrow({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[type.eyebrow, style]}>{children}</Text>;
}

/** Heavy sans + pink serif-italic accent word: the brand's signature headline. */
export function DisplayTitle({ lead, accent, size = 32, style }: { lead: string; accent?: string; size?: number; style?: StyleProp<TextStyle> }) {
  return (
    <Text accessibilityRole="header" style={[type.display, { fontSize: size, lineHeight: size * 1.12 }, style]}>
      {lead}
      {accent ? <Text style={[type.accent, { fontSize: size * 1.02 }]}> {accent}</Text> : null}
    </Text>
  );
}

// ---------- Buttons ----------
type Variant = 'primary' | 'outline' | 'ghost';
export function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  loading,
  disabled,
  style,
  accessibilityHint,
}: {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
}) {
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inactive, busy: !!loading }}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && { backgroundColor: pressed ? colors.primaryPressed : colors.primary },
        variant === 'outline' && { borderWidth: 1.5, borderColor: colors.primary, backgroundColor: pressed ? colors.primaryTint : '#fff' },
        variant === 'ghost' && { backgroundColor: pressed ? colors.primaryTint : 'transparent' },
        inactive && { opacity: 0.55 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={variant === 'primary' ? '#fff' : colors.primary} /> : icon}
      <Text style={[styles.buttonText, { color: variant === 'primary' ? '#fff' : variant === 'outline' ? colors.primary : colors.body }]}>
        {title}
      </Text>
    </Pressable>
  );
}

// ---------- Filters ----------
/** Three tappable tiles with counts; tapping the active one clears the filter. */
export function CategoryTiles({
  value,
  onChange,
  counts,
}: {
  value: SiteCategory | undefined;
  onChange: (v: SiteCategory | undefined) => void;
  counts: Partial<Record<SiteCategory, number>>;
}) {
  return (
    <View style={styles.tiles} accessibilityRole="radiogroup" accessibilityLabel="Browse by category">
      {SITE_CATEGORIES.map((c) => {
        const active = c === value;
        const Icon = CATEGORY_ICONS[c];
        return (
          <Pressable
            key={c}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={`${CATEGORY_LABELS[c]}, ${counts[c] ?? 0} places`}
            onPress={() => {
              tap();
              onChange(active ? undefined : c);
            }}
            style={({ pressed }) => [styles.tile, active && styles.tileActive, pressed && { transform: [{ scale: 0.97 }] }]}
          >
            <View style={[styles.tileIcon, active && { backgroundColor: 'rgba(255,255,255,0.15)' }]}>
              <Icon size={20} color={active ? colors.goldLight : colors.goldText} />
            </View>
            <Text style={[styles.tileLabel, active && { color: '#fff' }]}>{CATEGORY_LABELS[c]}</Text>
            <Text style={[styles.tileCount, active && { color: 'rgba(255,255,255,0.75)' }]}>
              {counts[c] ?? 0} {(counts[c] ?? 0) === 1 ? 'place' : 'places'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SearchBar({ value, onChange, placeholder = 'Search a place or town…' }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <View style={styles.search}>
      <Search size={19} color={colors.primary} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        accessibilityLabel="Search destinations"
        returnKeyType="search"
        autoCorrect={false}
        style={styles.searchInput}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} hitSlop={10} accessibilityRole="button" accessibilityLabel="Clear search">
          <X size={18} color={colors.muted} />
        </Pressable>
      ) : null}
    </View>
  );
}

// ---------- Site pieces ----------
export function SiteImage({ site, style, rounded = 0 }: { site: Pick<SiteSnapshot, 'imageUrl' | 'name' | 'category'> & { imageAlt?: string | null }; style?: StyleProp<ViewStyle>; rounded?: number }) {
  const uri = imageUri(site.imageUrl);
  const Icon = CATEGORY_ICONS[site.category];
  return (
    <View style={[{ overflow: 'hidden', borderRadius: rounded, backgroundColor: colors.primarySoft }, style]}>
      {uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          accessibilityLabel={site.imageAlt ?? site.name}
        />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.placeholder]} accessibilityLabel={`${site.name} (photo coming soon)`}>
          <View style={styles.placeholderTile}>
            <Icon size={26} color={colors.primaryBright} />
          </View>
        </View>
      )}
    </View>
  );
}

/** Gold category chip used on photos. */
export function CategoryChip({ category, style }: { category: SiteCategory; style?: StyleProp<ViewStyle> }) {
  const Icon = CATEGORY_ICONS[category];
  return (
    <View style={[styles.catChip, style]}>
      <Icon size={13} color={colors.ink} />
      <Text style={styles.catChipText}>{CATEGORY_LABELS[category]}</Text>
    </View>
  );
}

export function Location({ children, style }: { children: string; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      <MapPin size={13} color={colors.primary} />
      <Text numberOfLines={1} style={{ fontFamily: font.semibold, fontSize: 13, color: colors.primary, flexShrink: 1 }}>
        {children}
      </Text>
    </View>
  );
}

export function HeartButton({ site, size = 40, style }: { site: Site | SiteSnapshot; size?: number; style?: StyleProp<ViewStyle> }) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(site.slug);
  const scale = useRef(new Animated.Value(1)).current;
  return (
    <Pressable
      onPress={() => {
        tap();
        Animated.sequence([
          Animated.timing(scale, { toValue: 1.25, duration: 110, useNativeDriver: Platform.OS !== 'web' }),
          Animated.spring(scale, { toValue: 1, useNativeDriver: Platform.OS !== 'web' }),
        ]).start();
        toggle(site);
      }}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={active ? `Remove ${site.name} from favorites` : `Save ${site.name} to favorites`}
      style={[styles.heart, { width: size, height: size, borderRadius: size / 2 }, style]}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <Heart size={size * 0.48} color={active ? colors.primaryBright : colors.primary} fill={active ? colors.primaryBright : 'transparent'} />
      </Animated.View>
    </Pressable>
  );
}

/** Large photo card for the Featured carousel. */
export function FeaturedCard({ site, width, onPress }: { site: Site; width: number; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${site.name}, ${site.town}. Open details`}
      style={({ pressed }) => [{ width }, pressed && { transform: [{ scale: 0.98 }] }]}
    >
      <View style={styles.featured}>
        <SiteImage site={site} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={['rgba(18,28,46,0)', 'rgba(18,28,46,0.9)']} start={{ x: 0, y: 0.35 }} end={{ x: 0, y: 1 }} style={StyleSheet.absoluteFill} />
        <CategoryChip category={site.category} style={{ position: 'absolute', top: 14, left: 14 }} />
        <HeartButton site={site} size={38} style={{ position: 'absolute', top: 12, right: 12 }} />
        <View style={{ position: 'absolute', left: 16, right: 16, bottom: 16 }}>
          <Text style={styles.featuredTown}>{site.town.toUpperCase()}</Text>
          <Text style={styles.featuredName} numberOfLines={2}>
            {site.name}
          </Text>
          <Text style={styles.featuredSummary} numberOfLines={2}>
            {site.summary}
          </Text>
        </View>
      </View>
    </Pressable>
  );
}

/** Compact row for the full list: thumbnail, name, town, category, heart. */
export function PlaceRow({ site, onPress }: { site: Site; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${site.name}, ${site.town}. Open details`}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.primaryTint }]}
    >
      <SiteImage site={site} style={{ width: 84, height: 84 }} rounded={14} />
      <View style={{ flex: 1, gap: 3 }}>
        <Text style={[type.label, { fontSize: 15 }]} numberOfLines={2}>
          {site.name}
        </Text>
        <Location>{site.town}</Location>
        <Text style={[type.small, { fontSize: 12 }]} numberOfLines={1}>
          {CATEGORY_LABELS[site.category]}
          {site.tags.length ? ` · ${site.tags.join(' · ')}` : ''}
        </Text>
      </View>
      <HeartButton site={site} size={38} />
    </Pressable>
  );
}

// ---------- States ----------
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const opacity = useRef(new Animated.Value(0.5)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(opacity, { toValue: 0.5, duration: 700, useNativeDriver: Platform.OS !== 'web' }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={[{ backgroundColor: colors.primarySoft, borderRadius: 10, opacity }, style]} />;
}

export function PlaceRowSkeleton() {
  return (
    <View style={styles.row} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Skeleton style={{ width: 84, height: 84, borderRadius: 14 }} />
      <View style={{ flex: 1, gap: 8 }}>
        <Skeleton style={{ height: 16, width: '75%' }} />
        <Skeleton style={{ height: 12, width: '45%' }} />
      </View>
    </View>
  );
}

export function EmptyState({ icon, title, message, action }: { icon: ReactNode; title: string; message?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>{icon}</View>
      <Text style={[type.heading, { textAlign: 'center' }]}>{title}</Text>
      {message ? <Text style={[type.body, { textAlign: 'center', marginTop: 6 }]}>{message}</Text> : null}
      {action ? <View style={{ marginTop: 18 }}>{action}</View> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={[styles.empty, { borderColor: '#F3C9CC', backgroundColor: '#FFF7F7' }]} accessibilityRole="alert">
      <Text style={[type.heading, { textAlign: 'center' }]}>We couldn't load this</Text>
      <Text style={[type.body, { textAlign: 'center', marginTop: 6 }]}>{message}</Text>
      {onRetry ? (
        <Button title="Try again" variant="outline" onPress={onRetry} icon={<RotateCw size={16} color={colors.primary} />} style={{ marginTop: 16 }} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    borderRadius: radii.md,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  buttonText: { fontFamily: font.bold, fontSize: 15 },
  tiles: { flexDirection: 'row', gap: 10 },
  tile: {
    flex: 1,
    padding: 12,
    borderRadius: radii.lg,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    gap: 2,
  },
  tileActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tileIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.goldSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  tileLabel: { fontFamily: font.extrabold, fontSize: 14, color: colors.ink },
  tileCount: { fontFamily: font.medium, fontSize: 12, color: colors.muted },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    ...cardShadow,
  },
  searchInput: { flex: 1, fontFamily: font.medium, fontSize: 15, color: colors.ink, paddingVertical: 12 },
  placeholder: { alignItems: 'center', justifyContent: 'center', backgroundColor: colors.primaryTint },
  placeholderTile: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryBright,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  catChipText: { fontFamily: font.extrabold, fontSize: 11.5, color: colors.ink },
  heart: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: HIT - 4,
  },
  featured: { height: 300, borderRadius: radii.xl, overflow: 'hidden', backgroundColor: colors.primarySoft, ...cardShadow },
  featuredTown: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 1.6, color: colors.goldLight },
  featuredName: { fontFamily: font.extrabold, fontSize: 22, lineHeight: 27, color: '#fff', marginTop: 3, letterSpacing: -0.3 },
  featuredSummary: { fontFamily: font.regular, fontSize: 13, lineHeight: 18, color: 'rgba(255,255,255,0.8)', marginTop: 6 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    padding: 10,
    paddingRight: 12,
    backgroundColor: '#fff',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  empty: {
    alignItems: 'center',
    padding: 28,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: colors.borderStrong,
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
});
