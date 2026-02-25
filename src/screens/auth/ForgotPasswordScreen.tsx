import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../../types';
import { resetPassword } from '../../api/auth';
import { Button } from '../../components/common/Button';
import { theme } from '../../theme';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

export const ForgotPasswordScreen: React.FC<Props> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert('שגיאה', 'נא להזין כתובת אימייל');
      return;
    }

    setLoading(true);
    try {
      await resetPassword(email.trim());
      Alert.alert(
        'נשלח בהצלחה',
        'אם הכתובת רשומה במערכת, תקבל אימייל עם קישור לאיפוס סיסמה.',
        [{ text: 'אישור', onPress: () => navigation.goBack() }]
      );
    } catch (error: any) {
      Alert.alert('שגיאה', error.message || 'אירעה שגיאה, נסה שנית');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <Text style={styles.title}>איפוס סיסמה</Text>
        <Text style={styles.subtitle}>הזן את כתובת האימייל שלך ונשלח לך קישור לאיפוס</Text>

        <Text style={styles.label}>אימייל</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          placeholder="your@email.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textAlign="right"
        />

        <Button
          title="שלח קישור איפוס"
          onPress={handleReset}
          loading={loading}
          size="lg"
          style={styles.button}
        />

        <Button
          title="חזרה להתחברות"
          onPress={() => navigation.goBack()}
          variant="ghost"
          style={styles.backButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  subtitle: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xl,
  },
  label: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
    textAlign: 'right',
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.lg,
    marginBottom: theme.spacing.md,
    color: theme.colors.text,
  },
  button: {
    marginTop: theme.spacing.md,
  },
  backButton: {
    marginTop: theme.spacing.md,
  },
});
