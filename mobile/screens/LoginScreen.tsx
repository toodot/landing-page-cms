import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  Alert,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { Camera, useCameraDevices } from 'react-native-vision-camera';
import { useQRCode } from 'vision-camera-code-scanner';
import { IconButton, Button, activityindicator } from 'react-native-paper';
import RNBluetoothClassic from 'react-native-bluetooth-classic';

const LoginScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [hasPermission, setHasPermission] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const devices = useCameraDevices();
  const device = devices.back;
  const { codeScanner } = useQRCode();

  useEffect(() => {
    const checkPermission = async () => {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.CAMERA,
            {
              title: 'Camera Permission',
              message: 'OpenClaw needs camera access to scan QR codes',
              buttonNeutral: 'Ask Me Later',
              buttonNegative: 'Cancel',
              buttonPositive: 'OK',
            }
          );
          setHasPermission(granted === PermissionsAndroid.RESULTS.GRANTED);
        } catch (err) {
          console.warn(err);
          setHasPermission(false);
        }
      } else {
        const status = await Camera.getCameraPermissionStatus();
        setHasPermission(status === 'authorized');
      }
    };
    checkPermission();
  }, []);

  const handleQRScanner = (codes: any[]) => {
    if (codes.length > 0 && !isScanning) {
      setIsScanning(true);
      const qrData = codes[0].value;
      processQRCode(qrData);
    }
  };

  const processQRCode = async (qrData: string) => {
    try {
      // Parse QR data (format: "OPENCLAW:token:deviceId")
      const parts = qrData.split(':');
      if (parts[0] === 'OPENCLAW' && parts[1] && parts[2]) {
        const token = parts[1];
        const deviceId = parts[2];

        // Call pairing API
        const response = await fetch('https://api.openclaw.com/pair', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token, deviceId }),
        });

        if (response.ok) {
          Alert.alert('Success', 'Device paired successfully!');
          navigation.replace('Dashboard');
        } else {
          Alert.alert('Error', 'Failed to pair device');
        }
      } else {
        Alert.alert('Invalid QR', 'Please scan a valid OpenClaw QR code');
      }
    } catch (error) {
      Alert.alert('Error', 'Network error during pairing');
    } finally {
      setIsScanning(false);
    }
  };

  if (!device) {
    return (
      <View style={styles.container}>
        <Text>No camera available</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>OpenClaw Mobile</Text>
        <Text style={styles.subtitle}>Pair with Desktop Extension</Text>
      </View>

      {hasPermission ? (
        <View style={styles.scannerContainer}>
          <Camera
            style={styles.camera}
            device={device}
            isActive={true}
            codeScanner={codeScanner}
            onCodeScanned={handleQRScanner}
          />
          <View style={styles.scanOverlay}>
            <View style={styles.scanFrame} />
            <Text style={styles.scanText}>
              Position QR code within frame
            </Text>
          </View>
          <IconButton
            icon="refresh"
            size={24}
            onPress={() => {}}
            style={styles.refreshButton}
          />
        </View>
      ) : (
        <View style={styles.permissionPrompt}>
          <Text style={styles.permissionText}>
            Camera access required for QR scanning
          </Text>
          <Button
            mode="contained"
            onPress={() => {
              if (Platform.OS === 'android') {
                PermissionsAndroid.openSettings();
              } else {
                Camera.openSettings();
              }
            }}
          >
            Open Settings
          </Button>
        </View>
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          style={styles.linkButton}
          onPress={() => navigation.navigate('ManualPairing')}
        >
          <Text style={styles.linkText}>Manual Pairing</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    padding: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  scannerContainer: {
    flex: 1,
    position: 'relative',
    margin: 16,
    borderRadius: 16,
    overflow: 'hidden',
  },
  camera: {
    flex: 1,
  },
  scanOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 2,
    borderColor: '#4F46E5',
    borderRadius: 16,
    backgroundColor: 'transparent',
  },
  scanText: {
    marginTop: 16,
    color: '#FFFFFF',
    fontSize: 14,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
  },
  refreshButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  permissionPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  permissionText: {
    fontSize: 16,
    textAlign: 'center',
    color: '#6B7280',
    marginBottom: 24,
  },
  footer: {
    padding: 16,
    alignItems: 'center',
  },
  linkButton: {
    padding: 8,
  },
  linkText: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: '500',
  },
});

export default LoginScreen;