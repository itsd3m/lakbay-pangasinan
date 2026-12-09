import { router, Stack } from 'expo-router';
import { Compass } from 'lucide-react-native';
import { View } from 'react-native';
import { Button, EmptyState } from '../src/components/ui';
import { colors } from '../src/theme';

export default function NotFound() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 20, backgroundColor: colors.background }}>
      <Stack.Screen options={{ title: 'Not found' }} />
      <EmptyState
        icon={<Compass size={26} color={colors.primary} />}
        title="This path is uncharted"
        message="The screen you were looking for doesn't exist."
        action={<Button title="Go home" onPress={() => router.replace('/')} />}
      />
    </View>
  );
}
