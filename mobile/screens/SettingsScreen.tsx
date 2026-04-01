import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Switch,
  Divider,
  List,
  IconButton,
  Card,
} from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface SettingsScreenProps {
  navigation: any;
}

interface Settings {
  apiKey: string;
  endpointUrl: string;
  timeout: number;
  retries: number;
  notificationsEnabled: boolean;
  statusNotifications: boolean;
  exportNotifications: boolean;
  errorNotifications: boolean;
  weeklySummaries: boolean;
  deviceName: string;
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const [settings, setSettings] = useState<Settings>({
    apiKey: '',
    endpointUrl: 'https://api.openclaw.com',
    timeout: 30,
    retries: 3,
    notificationsEnabled: true,
    statusNotifications: false,
    exportNotifications: true,
    errorNotifications: true,
    weeklySummaries: false,
    deviceName: '',
  });

  const [saving, setSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);

  useEffect(() => {
    loadSettings();
    getDeviceName();
  }, []);

  const loadSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('settings');
      if (saved) {
        setSettings(JSON.parse(saved));
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    }
  };

  const getDeviceName = async () => {
    // Get device name (platform dependent)
    const name =
      Platform.OS === 'ios'
        ? 'iOS Device'
        : 'Android Device'; // Could use react-native-device-info
    setSettings((prev) => ({ ...prev, deviceName: name }));
  };

  const saveSettings = async () => {
    setSaving(true);
    try {
      await AsyncStorage.setItem('settings', JSON.stringify(settings));
      Alert.alert('Success', 'Settings saved successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <K extends keyof Settings>(
    key: K,
    value: Settings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const logout = () => {
    Alert.alert('Confirm Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.multiRemove(['settings', 'auth_token']);
          navigation.replace('Login');
        },
      },
    ]);
  };

  const clearCache = async () => {
    Alert.alert('Clear Cache', 'This will clear all cached data', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        onPress: async () => {
          try {
            await AsyncStorage.multiRemove(['settings', 'cached_exports']);
            Alert.alert('Success', 'Cache cleared');
          } catch (error) {
            Alert.alert('Error', 'Failed to clear cache');
          }
        },
      },
    ]);
  };

  const checkUpdates = async () => {
    // TODO: Implement version check
    Alert.alert('Info', 'You are on the latest version (1.2.3)');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll}>
        {/* Account Section */}
        <Card style={styles.card}>
          <Card.Title title="Account" />
          <Card.Content>
            <List.Item
              title="Device Name"
              description={settings.deviceName}
              left={(props) => <List.Icon {...props} icon="cellphone" />}
            />
            <Divider />
            <List.Item
              title="Status"
              description="Connected"
              left={(props) => <List.Icon {...props} icon="check-circle" />}
              right={(props) => (
                <IconButton {...props} icon="link" size={20} />
              )}
            />
          </Card.Content>
        </Card>

        {/* API Configuration */}
        <Card style={styles.card}>
          <Card.Title title="API Configuration" />
          <Card.Content>
            <Text style={styles.label}>Endpoint URL</Text>
            <TextInput
              mode="outlined"
              value={settings.endpointUrl}
              onChangeText={(text) => updateSetting('endpointUrl', text)}
              style={styles.input}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={[styles.label, { marginTop: 16 }]}>API Key</Text>
            <View style={styles.apiKeyContainer}>
              <TextInput
                mode="outlined"
                value={settings.apiKey}
                onChangeText={(text) => updateSetting('apiKey', text)}
                style={[styles.input, { flex: 1 }]}
                secureTextEntry={!showApiKey}
              />
              <IconButton
                icon={showApiKey ? 'eye-off' : 'eye'}
                onPress={() => setShowApiKey(!showApiKey)}
              />
            </View>

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Timeout (s)</Text>
                <TextInput
                  mode="outlined"
                  value={String(settings.timeout)}
                  onChangeText={(text) =>
                    updateSetting('timeout', parseInt(text) || 30)
                  }
                  keyboardType="numeric"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Retries</Text>
                <TextInput
                  mode="outlined"
                  value={String(settings.retries)}
                  onChangeText={(text) =>
                    updateSetting('retries', parseInt(text) || 3)
                  }
                  keyboardType="numeric"
                />
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Notifications */}
        <Card style={styles.card}>
          <Card.Title title="Notifications" />
          <Card.Content>
            <List.Item
              title="Enable Notifications"
              description="Receive push notifications"
              left={(props) => <List.Icon {...props} icon="bell" />}
              right={() => (
                <Switch
                  value={settings.notificationsEnabled}
                  onValueChange={(value) =>
                    updateSetting('notificationsEnabled', value)
                  }
                />
              )}
            />
            <Divider />
            <List.Item
              title="Tool Status Changes"
              description="When tools start/stop"
              left={(props) => <List.Icon {...props} icon="play-pause" />}
              right={() => (
                <Switch
                  value={settings.statusNotifications}
                  onValueChange={(value) =>
                    updateSetting('statusNotifications', value)
                  }
                />
              )}
            />
            <Divider />
            <List.Item
              title="Export Ready"
              description="When exports are ready to download"
              left={(props) => <List.Icon {...props} icon="download" />}
              right={() => (
                <Switch
                  value={settings.exportNotifications}
                  onValueChange={(value) =>
                    updateSetting('exportNotifications', value)
                  }
                />
              )}
            />
            <Divider />
            <List.Item
              title="Errors & Warnings"
              description="For failed operations"
              left={(props) => <List.Icon {...props} icon="alert-circle" />}
              right={() => (
                <Switch
                  value={settings.errorNotifications}
                  onValueChange={(value) =>
                    updateSetting('errorNotifications', value)
                  }
                />
              )}
            />
            <Divider />
            <List.Item
              title="Weekly Summaries"
              description="Receive weekly reports"
              left={(props) => <List.Icon {...props} icon="chart-bar" />}
              right={() => (
                <Switch
                  value={settings.weeklySummaries}
                  onValueChange={(value) =>
                    updateSetting('weeklySummaries', value)
                  }
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* About */}
        <Card style={styles.card}>
          <Card.Title title="About" />
          <Card.Content>
            <List.Item
              title="Version"
              description="1.2.3 (Build 42)"
              left={(props) => <List.Icon {...props} icon="information" />}
            />
            <Divider />
            <List.Item
              title="Check for Updates"
              left={(props) => <List.Icon {...props} icon="update" />}
              right={(props) => (
                <IconButton
                  {...props}
                  icon="chevron-right"
                  onPress={checkUpdates}
                />
              )}
            />
            <Divider />
            <List.Item
              title="Documentation"
              left={(props) => <List.Icon {...props} icon="book-open-variant" />}
              right={(props) => (
                <IconButton
                  {...props}
                  icon="open-in-new"
                  onPress={() => {
                    /* Open docs URL */
                  }}
                />
              )}
            />
            <Divider />
            <List.Item
              title="Support"
              description="Get help & report issues"
              left={(props) => <List.Icon {...props} icon="help-circle" />}
              right={(props) => (
                <IconButton
                  {...props}
                  icon="open-in-new"
                  onPress={() => {
                    /* Open support URL */
                  }}
                />
              )}
            />
          </Card.Content>
        </Card>

        {/* Actions */}
        <View style={styles.actions}>
          <Button
            mode="outlined"
            onPress={clearCache}
            style={styles.actionButton}
          >
            Clear Cache
          </Button>
          <Button
            mode="contained"
            onPress={saveSettings}
            loading={saving}
            disabled={saving}
            style={styles.actionButton}
          >
            Save Settings
          </Button>
        </View>

        <Button
          mode="text"
          onPress={logout}
          textColor="#EF4444"
          style={styles.logoutButton}
        >
          Logout
        </Button>

        <Text style={styles.footer}>
          OpenClaw Mobile v1.2.3 • © 2026 OpenClaw Team
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  scroll: {
    flex: 1,
  },
  card: {
    margin: 16,
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 8,
    fontWeight: '500',
  },
  input: {
    backgroundColor: '#FFFFFF',
  },
  apiKeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 16,
  },
  halfInput: {
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
  },
  logoutButton: {
    margin: 16,
    marginTop: 24,
  },
  footer: {
    textAlign: 'center',
    color: '#9CA3AF',
    fontSize: 12,
    padding: 24,
    paddingTop: 8,
  },
});

export default SettingsScreen;