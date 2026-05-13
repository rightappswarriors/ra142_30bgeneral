import { Slot } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { TimeProvider } from '../contexts/TimeContext';

export default function RootLayout() {
  return (
    <TimeProvider>
      <SafeAreaView style={{ flex: 1 }}>
        {/* This renders nested routes */}
        <Slot />
        <Toast />
      </SafeAreaView>
    </TimeProvider>
  );
}
