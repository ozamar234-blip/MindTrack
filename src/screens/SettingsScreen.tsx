import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
  Switch,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuthContext } from '../context/AuthContext';
import { signOut, updateProfile } from '../api/auth';
import { supabase } from '../api/supabase';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { theme } from '../theme';
import { DISCLAIMER_HE, APP_VERSION, EVENT_TYPES } from '../utils/constants';

export const SettingsScreen: React.FC = () => {
  const { user, profile, refreshProfile } = useAuthContext();
  const [displayName, setDisplayName] = useState(profile?.display_name || '');
  const [condition, setCondition] = useState(profile?.primary_condition || 'general');
  const [notifications, setNotifications] = useState(profile?.notifications_enabled ?? true);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!user?.id) return;
    setSaving(true);
    try {
      await updateProfile(user.id, {
        display_name: displayName,
        primary_condition: condition,
        notifications_enabled: notifications,
      });
      await refreshProfile();
      Alert.alert('נשמר!', 'ההגדרות עודכנו בהצלחה.');
    } catch (err: any) {
      Alert.alert('שגיאה', err.message || 'לא הצלחנו לשמור');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteData = () => {
    Alert.alert(
      'מחיקת כל הנתונים',
      'פעולה זו תמחק את כל האירועים, הצ\'ק-אינים והתובנות שלך. פעולה זו אינה ניתנת לביטול!',
      [
        { text: 'ביטול', style: 'cancel' },
        {
          text: 'מחק הכל',
          style: 'destructive',
          onPress: async () => {
            if (!user?.id) return;
            try {
              await supabase.from('events').delete().eq('user_id', user.id);
              await supabase.from('daily_checkins').delete().eq('user_id', user.id);
              await supabase.from('ai_insights').delete().eq('user_id', user.id);
              await supabase.from('breathing_sessions').delete().eq('user_id', user.id);
              Alert.alert('הושלם', 'כל הנתונים שלך נמחקו.');
            } catch (err) {
              Alert.alert('שגיאה', 'אירעה שגיאה במחיקת הנתונים');
            }
          },
        },
      ]
    );
  };

  const handleSignOut = () => {
    Alert.alert('התנתקות', 'האם אתה בטוח?', [
      { text: 'ביטול', style: 'cancel' },
      {
        text: 'התנתק',
        onPress: async () => {
          try {
            await signOut();
          } catch (err) {
            console.error('Sign out error:', err);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>⚙️ הגדרות</Text>

        {/* Display Name */}
        <Card style={styles.card}>
          <Text style={styles.label}>שם תצוגה</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="השם שלך"
            textAlign="right"
          />
        </Card>

        {/* Primary Condition */}
        <Card style={styles.card}>
          <Text style={styles.label}>מצב ראשי</Text>
          <View style={styles.conditionRow}>
            {EVENT_TYPES.map((t) => (
              <TouchableOpacity
                key={t.key}
                style={[
                  styles.conditionChip,
                  condition === t.key && styles.conditionChipActive,
                ]}
                onPress={() => setCondition(t.key)}
              >
                <Text
                  style={[
                    styles.conditionText,
                    condition === t.key && styles.conditionTextActive,
                  ]}
                >
                  {t.label_he}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        {/* Notifications */}
        <Card style={styles.card}>
          <View style={styles.switchRow}>
            <Text style={styles.label}>התראות</Text>
            <Switch
              value={notifications}
              onValueChange={setNotifications}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary + '60' }}
              thumbColor={notifications ? theme.colors.primary : '#f4f4f4'}
            />
          </View>
        </Card>

        {/* Save Button */}
        <Button
          title="שמור הגדרות"
          onPress={handleSave}
          loading={saving}
          size="lg"
          style={styles.saveButton}
        />

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>אזור מסוכן</Text>
          <Button
            title="🗑️ מחק את כל הנתונים שלי"
            onPress={handleDeleteData}
            variant="outline"
            size="md"
            style={styles.deleteButton}
            textStyle={{ color: theme.colors.error }}
          />
          <Button
            title="התנתק"
            onPress={handleSignOut}
            variant="ghost"
            size="md"
          />
        </View>

        {/* Disclaimer */}
        <Card style={styles.disclaimerCard}>
          <Text style={styles.disclaimerText}>{DISCLAIMER_HE}</Text>
        </Card>

        {/* Version */}
        <Text style={styles.version}>MindTrack v{APP_VERSION}</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  scrollContent: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  title: {
    fontSize: theme.fontSize.xxl,
    fontWeight: '700',
    color: theme.colors.text,
    textAlign: 'right',
    marginBottom: theme.spacing.lg,
  },
  card: {
    marginBottom: theme.spacing.md,
  },
  label: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    textAlign: 'right',
  },
  input: {
    backgroundColor: theme.colors.background,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.md,
    fontSize: theme.fontSize.lg,
    color: theme.colors.text,
  },
  conditionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: theme.spacing.sm,
  },
  conditionChip: {
    paddingVertical: theme.spacing.sm,
    paddingHorizontal: theme.spacing.md,
    borderRadius: theme.borderRadius.full,
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  conditionChipActive: {
    backgroundColor: theme.colors.primary + '15',
    borderColor: theme.colors.primary,
  },
  conditionText: {
    fontSize: theme.fontSize.md,
    color: theme.colors.textSecondary,
  },
  conditionTextActive: {
    color: theme.colors.primary,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  saveButton: {
    marginBottom: theme.spacing.xl,
  },
  dangerZone: {
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    paddingTop: theme.spacing.lg,
    alignItems: 'center',
    gap: theme.spacing.sm,
    marginBottom: theme.spacing.lg,
  },
  dangerTitle: {
    fontSize: theme.fontSize.md,
    fontWeight: '600',
    color: theme.colors.error,
    marginBottom: theme.spacing.sm,
  },
  deleteButton: {
    borderColor: theme.colors.error,
  },
  disclaimerCard: {
    backgroundColor: theme.colors.warning + '15',
    marginBottom: theme.spacing.md,
  },
  disclaimerText: {
    fontSize: theme.fontSize.sm,
    color: theme.colors.text,
    lineHeight: 20,
    textAlign: 'right',
  },
  version: {
    textAlign: 'center',
    color: theme.colors.textSecondary,
    fontSize: theme.fontSize.sm,
  },
});
