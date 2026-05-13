import { Camera, CameraType, CameraView } from 'expo-camera';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Overlay from './components/Overlay';

export default function QRScanner() {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [scanned, setScanned] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const router = useRouter();

  useEffect(() => {
    (async () => {
      const { status } = await Camera.requestCameraPermissionsAsync();
      setHasPermission(status === 'granted');
    })();
  }, []);

  const handleBarCodeScanned = ({ type, data }: any) => {
    setScanned(true);
    alert(`Bar code with type ${type} and data ${data} has been scanned!`);
    router.push({
      pathname: './Camera',
      params: { photoUri: data },
    });
  };

  if (hasPermission === null) return <Text>Requesting camera permission...</Text>;
  if (hasPermission === false) return <Text>No access to camera</Text>;

  return (
    <View style={styles.container}>
      <CameraView
        style={styles.camera}
        facing={facing}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      <Overlay />

      <Pressable
        style={styles.historyButton}
        onPress={() => router.push('./History')}
        android_ripple={{ color: '#ffffff30', borderless: false }}
      >
        <Text style={styles.historyButtonText}>View History</Text>
      </Pressable>

      {scanned && <Text style={styles.scannedText}>Scanned! Going to Camera screen...</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  camera: { flex: 1 },
  scannedText: {
    position: 'absolute',
    top: 50,
    left: 50,
    zIndex: 10,
    color: 'white',
  },
  historyButton: {
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    zIndex: 999,
    elevation: 5,
  },
  historyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
