import { CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { useTime } from '../contexts/TimeContext';

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const cameraRef = useRef<CameraView>(null);
  const timeRef = useRef<number | null>(null);
  const { addRecord } = useTime();
  const router = useRouter();

  const CAMERA_FACING: CameraType = 'front';


  useEffect(() => {
    async function getCurrentLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setLocationError('Permission denied');
          return;
        }
        await Location.enableNetworkProviderAsync();
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Highest });
        setLocation(loc);
      } catch {
        setLocationError('Error getting location');
      }
    }
    getCurrentLocation();
  }, []);


  useEffect(() => {
    return () => {
      if (timeRef.current) clearTimeout(timeRef.current);
      setPhotoUri(null);
      setIsRedirecting(false);
    };
  }, []);

  const handleTimeAction = async (type: 'in' | 'out') => {
    const now = new Date();
    const timestamp = now.toISOString();
    let uri: string | undefined;

    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      uri = photo.uri;
      setPhotoUri(uri);
      setIsRedirecting(true);
    }

    addRecord({ type, timestamp, photoUri: uri });

    Toast.show({
      type: 'success',
      text1: `Time ${type === 'in' ? 'In' : 'Out'}`,
      text2: `Recorded at ${timestamp}`,
      position: 'bottom',
      visibilityTime: 2500,
    });


    timeRef.current = setTimeout(() => {
      router.replace('/QrScanner');
    }, 5000);
  };

  const cancelRedirect = () => {
    if (timeRef.current) {
      clearTimeout(timeRef.current);
      timeRef.current = null;
      setIsRedirecting(false);

      Toast.show({
        type: 'info',
        text1: 'Cancelled!',
        text2: 'You can retake your photo now.',
        position: 'bottom',
        visibilityTime: 2000,
      });
    }
  };


  if (!permission) {
    return (
      <View style={styles.centered}>
        <Text style={styles.whiteText}>Requesting camera permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Text style={styles.permissionText}>We need your permission to show the camera</Text>
        <TouchableOpacity onPress={requestPermission} style={styles.permissionButton}>
          <Text style={styles.permissionButtonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {location && (
        <Text style={styles.locationText}>
          {`Lat: ${location.coords.latitude.toFixed(5)}\nLon: ${location.coords.longitude.toFixed(5)}`}
        </Text>
      )}
      {locationError && <Text style={styles.locationError}>{locationError}</Text>}

      {!photoUri ? (
        <>
          <CameraView ref={cameraRef} style={styles.camera} facing={CAMERA_FACING} />

          <View style={styles.timeButtonsContainer}>
            <TouchableOpacity onPress={() => handleTimeAction('in')} style={[styles.timeButton, { backgroundColor: '#2563EB' }]}>
              <Text style={styles.timeButtonText}>Time In</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => handleTimeAction('out')} style={[styles.timeButton, { backgroundColor: '#DC2626' }]}>
              <Text style={styles.timeButtonText}>Time Out</Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.previewContainer}>
          <Image source={{ uri: photoUri }} style={styles.previewImage} resizeMode="center" />

          {isRedirecting ? (
            <TouchableOpacity onPress={cancelRedirect} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setPhotoUri(null)} style={styles.retakeButton}>
              <Text style={styles.retakeButtonText}>Retake</Text>
            </TouchableOpacity>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
			container: {
				flex: 1,
				backgroundColor: 'black'
			},
			centered: {
				flex: 1,
				justifyContent: 'center',
				alignItems: 'center',
				backgroundColor: 'black',
				paddingHorizontal: 16
			},
			whiteText: {
				color: 'white',
				fontSize: 18
			},
			permissionText: {
				textAlign: 'center',
				marginBottom: 16,
				fontSize: 18,
				color: 'white'
			},
			permissionButton: {
				backgroundColor: '#2563EB',
				paddingVertical: 12,
				paddingHorizontal: 24,
				borderRadius: 8
			},
			permissionButtonText: {
				color: 'white',
				fontWeight: 'bold',
				fontSize: 16
			},
			camera: {
				flex: 1,
				backgroundColor: 'black'
			},
			timeButtonsContainer: {
				position: 'absolute',
				bottom: 64,
				width: '100%',
				flexDirection: 'row',
				justifyContent: 'center',
				gap: 16,
				paddingHorizontal: 16
			},
			timeButton: {
				borderRadius: 32,
				paddingVertical: 12,
				paddingHorizontal: 32
			},
			timeButtonText: {
				color: 'white',
				fontWeight: 'bold',
				fontSize: 18
			},
			locationText: {
				position: 'absolute',
				top: 80,
				left: 16,
				color: 'white',
				fontSize: 16,
				backgroundColor: '#1E293B',
				paddingHorizontal: 8,
				paddingVertical: 4,
				borderRadius: 8
			},
			locationError: {
				position: 'absolute',
				top: 40,
				left: 16,
				color: '#DC2626',
				fontSize: 16
			},
			previewContainer: {
				flex: 1,
				justifyContent: 'center',
				alignItems: 'center'
			},
			previewImage: {
				flex: 1,
				width: '100%'
			},
			cancelText: {
				position: 'absolute',
				bottom: 120,
				color: 'white',
				fontSize: 16,
				fontWeight: 'bold',
				textAlign: 'center'
			},
			cancelButton: {
				position: 'absolute',
				bottom: 80,
				backgroundColor: '#DC2626',
				paddingVertical: 12,
				paddingHorizontal: 24,
				borderRadius: 8
			},
			cancelButtonText: {
				color: 'white',
				fontWeight: 'bold',
				fontSize: 16
			},
			retakeButton: {
				position: 'absolute',
				bottom: 80,
				backgroundColor: '#2563EB',
				paddingVertical: 12,
				paddingHorizontal: 24,
				borderRadius: 8
			},
			retakeButtonText: {
				color: 'white',
				fontWeight: 'bold',
				fontSize: 16
			},
		});