import { StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

/** Native: Leaflet page in a WebView; popup buttons post messages back. */
export function LeafletMap({ html, onOpen }: { html: string; onOpen: (slug: string) => void }) {
  return (
    <WebView
      originWhitelist={['*']}
      source={{ html, baseUrl: 'https://localhost/' }}
      style={StyleSheet.absoluteFill}
      onMessage={(e) => {
        try {
          const msg = JSON.parse(e.nativeEvent.data) as { type?: string; slug?: string };
          if (msg.type === 'open' && msg.slug) onOpen(msg.slug);
        } catch {
          /* ignore malformed messages */
        }
      }}
      setSupportMultipleWindows={false}
      javaScriptEnabled
      domStorageEnabled
    />
  );
}
