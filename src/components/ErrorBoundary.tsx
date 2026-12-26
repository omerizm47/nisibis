import { Component, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fonts, palettes } from '@/theme';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Üst düzey hata sınırı: herhangi bir ekran render sırasında hata fırlatırsa
 * uygulamanın beyaz ekrana düşmesini önler ve kurtarılabilir bir arayüz gösterir.
 * i18n'e ve temaya bağımlı değildir (sağlayıcıların üstünde de çalışabilsin diye).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    // Geliştirmede konsola yaz; üretimde Google Play vitals yakalar.
    console.warn('Nisibis UI error:', error);
  }

  private reset = (): void => {
    this.setState({ hasError: false });
  };

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Ekran açılamadı</Text>
        <Text style={styles.message}>Gezdiğin yerler kayıtlı. Tekrar denemek yeterli.</Text>
        <Text style={styles.message}>This screen could not open. Your progress is safe, please try again.</Text>
        <Pressable onPress={this.reset} accessibilityRole="button" style={styles.button}>
          <Text style={styles.buttonText}>Tekrar dene / Try again</Text>
        </Pressable>
      </View>
    );
  }
}

const c = palettes.day;

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', gap: 12, padding: 28, backgroundColor: c.ground },
  title: { fontFamily: fonts.display, fontSize: 27, lineHeight: 33, color: c.ink },
  message: { fontFamily: fonts.text, fontSize: 17, lineHeight: 22, color: c.ink2 },
  button: { marginTop: 12, minHeight: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: c.ink },
  buttonText: { fontFamily: fonts.uiStrong, fontSize: 16, color: c.ground },
});
