import DateTimePicker from '@react-native-community/datetimepicker';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CheckCircle2, X } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fieldErrors, formatDate, inquiryInputSchema } from '@ph/shared';
import { ApiError } from '../src/api';
import { Button } from '../src/components/ui';
import { useSendInquiry, useSites } from '../src/queries';
import { colors, font, radii, type } from '../src/theme';

function Field({ label, error, optional, children, hint }: { label: string; error?: string; optional?: boolean; children: ReactNode; hint?: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={type.label}>
        {label}
        {optional ? <Text style={{ color: colors.muted, fontFamily: font.medium }}> (optional)</Text> : null}
      </Text>
      {children}
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : hint ? (
        <Text style={[type.small, { fontSize: 12 }]}>{hint}</Text>
      ) : null}
    </View>
  );
}

function Input({ invalid, style, ...props }: TextInputProps & { invalid?: boolean }) {
  return <TextInput placeholderTextColor={colors.muted} style={[styles.input, invalid && { borderColor: colors.danger }, style]} {...props} />;
}

const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function InquiryScreen() {
  const params = useLocalSearchParams<{ sites?: string }>();
  const insets = useSafeAreaInsets();
  const sites = useSites();
  const send = useSendInquiry();
  const [values, setValues] = useState({
    name: '',
    email: '',
    phone: '',
    visitDate: '',
    groupSize: '2',
    message: '',
    siteSlugs: params.sites ? params.sites.split(',').filter(Boolean) : ([] as string[]),
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPicker, setShowPicker] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const set = <K extends keyof typeof values>(key: K, v: (typeof values)[K]) => {
    setValues((s) => ({ ...s, [key]: v }));
    if (errors[key]) setErrors(({ [key]: _r, ...rest }) => rest);
  };

  const submit = async () => {
    const parsed = inquiryInputSchema.safeParse(values);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }
    try {
      await send.mutateAsync(parsed.data);
      setSentTo(parsed.data.email);
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.fields).length) setErrors(err.fields);
    }
  };

  if (sentTo) {
    return (
      <View style={[styles.screen, styles.done, { paddingBottom: insets.bottom + 24 }]}>
        <CheckCircle2 size={56} color={colors.success} />
        <Text style={[type.title, { marginTop: 16, textAlign: 'center' }]}>Message sent — salamat!</Text>
        <Text style={[type.body, { textAlign: 'center', marginTop: 8 }]}>
          Our team will reply to {sentTo}. Replies usually take one to two working days.
        </Text>
        <Button title="Done" onPress={() => router.back()} style={{ marginTop: 24, alignSelf: 'stretch' }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 32, gap: 18 }} keyboardShouldPersistTaps="handled">
        <Text style={type.body}>Ask about routes, schedules, fees, accessibility or group visits. We reply by email.</Text>

        <Field label="Your name" error={errors.name}>
          <Input value={values.name} onChangeText={(v) => set('name', v)} autoComplete="name" textContentType="name" invalid={!!errors.name} accessibilityLabel="Your name" />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input
            value={values.email}
            onChangeText={(v) => set('email', v)}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            textContentType="emailAddress"
            invalid={!!errors.email}
            accessibilityLabel="Email"
          />
        </Field>
        <Field label="Phone" optional error={errors.phone}>
          <Input value={values.phone} onChangeText={(v) => set('phone', v)} keyboardType="phone-pad" placeholder="0917 123 4567" autoComplete="tel" invalid={!!errors.phone} accessibilityLabel="Phone, optional" />
        </Field>

        <View style={{ flexDirection: 'row', gap: 12 }}>
          <View style={{ flex: 1.4 }}>
            <Field label="Visit date" optional error={errors.visitDate}>
              <Pressable
                onPress={() => setShowPicker(true)}
                accessibilityRole="button"
                accessibilityLabel={values.visitDate ? `Visit date ${formatDate(values.visitDate)}. Change` : 'Choose a visit date'}
                style={[styles.input, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}
              >
                <CalendarDays size={18} color={colors.primary} />
                <Text style={{ flex: 1, fontFamily: font.medium, fontSize: 15, color: values.visitDate ? colors.ink : colors.muted }}>
                  {values.visitDate ? formatDate(values.visitDate) : 'Choose date'}
                </Text>
                {values.visitDate ? (
                  <Pressable onPress={() => set('visitDate', '')} hitSlop={10} accessibilityLabel="Clear date">
                    <X size={16} color={colors.muted} />
                  </Pressable>
                ) : null}
              </Pressable>
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Group size" error={errors.groupSize}>
              <Input value={values.groupSize} onChangeText={(v) => set('groupSize', v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" maxLength={3} invalid={!!errors.groupSize} accessibilityLabel="Group size" />
            </Field>
          </View>
        </View>
        {showPicker && (
          <DateTimePicker
            value={values.visitDate ? new Date(`${values.visitDate}T00:00:00`) : new Date()}
            mode="date"
            minimumDate={new Date()}
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            accentColor={colors.primary}
            onChange={(event, date) => {
              if (Platform.OS !== 'ios') setShowPicker(false);
              if (event.type === 'set' && date) set('visitDate', toIso(date));
              if (Platform.OS === 'ios' && event.type === 'set') setShowPicker(false);
            }}
          />
        )}

        <Field label="Your question" error={errors.message}>
          <Input
            value={values.message}
            onChangeText={(v) => set('message', v)}
            multiline
            textAlignVertical="top"
            style={{ minHeight: 120, paddingTop: 12 }}
            invalid={!!errors.message}
            accessibilityLabel="Your question"
          />
        </Field>

        {sites.data && sites.data.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={type.label}>
              Places you’re asking about <Text style={{ color: colors.muted, fontFamily: font.medium }}>(optional)</Text>
            </Text>
            {sites.data.map((s) => {
              const on = values.siteSlugs.includes(s.slug);
              return (
                <View key={s.slug} style={[styles.siteRow, on && { borderColor: colors.primary }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={type.label}>{s.name}</Text>
                    <Text style={[type.small, { fontSize: 12 }]}>{s.town}</Text>
                  </View>
                  <Switch
                    value={on}
                    onValueChange={() => set('siteSlugs', on ? values.siteSlugs.filter((x) => x !== s.slug) : [...values.siteSlugs, s.slug])}
                    trackColor={{ true: colors.primaryBright, false: colors.borderStrong }}
                    thumbColor="#fff"
                    accessibilityLabel={`Ask about ${s.name}`}
                  />
                </View>
              );
            })}
          </View>
        )}

        {send.isError && !(send.error instanceof ApiError && Object.keys(send.error.fields).length) ? (
          <Text style={[styles.error, styles.banner]} accessibilityRole="alert">
            {send.error.message}
          </Text>
        ) : null}
        {Object.keys(errors).length > 0 ? (
          <Text style={styles.error} accessibilityRole="alert">
            Please check the highlighted fields.
          </Text>
        ) : null}

        <Button title="Send inquiry" onPress={submit} loading={send.isPending} />
        <Text style={[type.small, { fontSize: 12, textAlign: 'center' }]}>We only use your details to answer this question.</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  done: { alignItems: 'center', justifyContent: 'center', padding: 28 },
  input: {
    minHeight: 50,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: '#fff',
    paddingHorizontal: 14,
    fontFamily: font.medium,
    fontSize: 15,
    color: colors.ink,
  },
  error: { fontFamily: font.semibold, fontSize: 12.5, color: colors.danger },
  banner: { backgroundColor: colors.dangerSoft, padding: 12, borderRadius: radii.md },
  siteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    backgroundColor: '#fff',
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
