import Constants from 'expo-constants';
import { router } from 'expo-router';
import { BookOpen, Compass, Heart, MessageCircleQuestion, Route, Search, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { pad2, SITE_CATEGORIES } from '@ph/shared';
import { Button, LogoMark } from '../../src/components/ui';
import { useSites } from '../../src/queries';
import { colors, font, radii, type } from '../../src/theme';

const PROMISES: Array<{ icon: LucideIcon; title: string; text: string }> = [
  { icon: Compass, title: 'Find it fast', text: 'Type a town, pick a type, open it in Maps.' },
  { icon: BookOpen, title: 'Know the story', text: 'A short summary, or the full history when you have time.' },
  { icon: ShieldCheck, title: 'Travel kindly', text: 'Checked facts, credited photos, respect for each place.' },
];

const FEATURES: Array<{ icon: LucideIcon; label: string }> = [
  { icon: Search, label: 'Search and browse by type' },
  { icon: BookOpen, label: 'Stories and visitor guides' },
  { icon: Heart, label: 'Save places to your trip' },
  { icon: Route, label: 'Open your route in Maps' },
  { icon: MessageCircleQuestion, label: 'Ask our team directly' },
];

export default function AboutScreen() {
  const insets = useSafeAreaInsets();
  const sites = useSites();
  const stats = [
    { value: sites.data ? pad2(sites.data.length) : '··', label: 'Destinations' },
    { value: pad2(SITE_CATEGORIES.length), label: 'Types' },
    { value: '02', label: 'Web & app' },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={{ paddingBottom: 36 }}>
      {/* Navy header, like the website's inner pages */}
      <View style={[styles.header, { paddingTop: insets.top + 20 }]}>
        <LogoMark inverted size={44} />
        <Text style={styles.headerEyebrow}>ABOUT LAKBAY PANGASINAN</Text>
        <Text style={styles.headerTitle} accessibilityRole="header">
          Made here, <Text style={styles.headerAccent}>for visitors.</Text>
        </Text>
        <Text style={styles.headerText}>
          Lakbay means journey. This app is our way of showing you around the province we call home.
        </Text>
      </View>

      <View style={styles.statementCard}>
        <Text style={styles.quoteMark}>“</Text>
        <Text style={styles.statement}>
          Show people around the way you would show a friend: the places you’re proud of, the stories behind them, and
          honest tips for getting there.
        </Text>
      </View>

      <View style={styles.px}>
        <Text style={[type.title, { fontSize: 19, marginTop: 28 }]}>What you can count on</Text>
        <View style={{ marginTop: 12, gap: 10 }}>
          {PROMISES.map(({ icon: Icon, title, text }) => (
            <View key={title} style={styles.promise}>
              <View style={styles.promiseIcon}>
                <Icon size={20} color={colors.goldLight} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.heading}>{title}</Text>
                <Text style={[type.body, { fontSize: 14, lineHeight: 20 }]}>{text}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.stats}>
        {stats.map((s) => (
          <View key={s.label} style={{ flex: 1 }}>
            <Text style={styles.statValue}>{s.value}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.px}>
        <Text style={[type.title, { fontSize: 19 }]}>In the app</Text>
        <View style={styles.featureList}>
          {FEATURES.map(({ icon: Icon, label }, i) => (
            <View key={label} style={[styles.featureRow, i > 0 && { borderTopWidth: 1, borderTopColor: colors.border }]}>
              <View style={styles.featureIcon}>
                <Icon size={17} color={colors.goldText} />
              </View>
              <Text style={[type.body, { flex: 1, color: colors.ink }]}>{label}</Text>
            </View>
          ))}
        </View>

        <Button
          title="Ask our team a question"
          icon={<MessageCircleQuestion size={18} color="#fff" />}
          onPress={() => router.push('/inquiry')}
          style={{ marginTop: 24 }}
        />

        <Text style={[type.small, { marginTop: 24, fontSize: 12 }]}>
          Photos are credited on each place; openly licensed images come from Wikimedia Commons. Fees and schedules change,
          so please confirm with local offices before you travel.
        </Text>
        <Text style={[type.small, { marginTop: 8, fontSize: 12 }]}>
          Lakbay Pangasinan · version {Constants.expoConfig?.version ?? '1.0.0'}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  header: { backgroundColor: colors.primary, paddingHorizontal: 20, paddingBottom: 56 },
  headerEyebrow: { fontFamily: font.extrabold, fontSize: 11, letterSpacing: 1.8, color: colors.goldLight, marginTop: 18 },
  headerTitle: { fontFamily: font.extrabold, fontSize: 32, lineHeight: 37, letterSpacing: -1, color: '#fff', marginTop: 6 },
  headerAccent: { fontFamily: font.serifItalic, color: colors.goldLight },
  headerText: { fontFamily: font.regular, fontSize: 15, lineHeight: 22, color: 'rgba(255,255,255,0.8)', marginTop: 8 },
  statementCard: {
    marginHorizontal: 20,
    marginTop: -34,
    backgroundColor: '#fff',
    borderRadius: radii.xl,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  quoteMark: { fontFamily: font.serif, fontSize: 44, lineHeight: 44, color: colors.primaryBright },
  statement: { fontFamily: font.serif, fontSize: 18, lineHeight: 26, color: colors.ink, marginTop: -8 },
  px: { paddingHorizontal: 20 },
  promise: {
    flexDirection: 'row',
    gap: 12,
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  promiseIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', backgroundColor: colors.primary, marginVertical: 28, paddingVertical: 22, paddingHorizontal: 20 },
  statValue: { fontFamily: font.serifItalic, fontSize: 32, color: colors.goldLight },
  statLabel: { fontFamily: font.semibold, fontSize: 12, color: 'rgba(255,255,255,0.75)' },
  featureList: { marginTop: 12, backgroundColor: '#fff', borderRadius: radii.lg, borderWidth: 1, borderColor: colors.border },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12 },
  featureIcon: { width: 32, height: 32, borderRadius: 10, backgroundColor: colors.goldSoft, alignItems: 'center', justifyContent: 'center' },
});
