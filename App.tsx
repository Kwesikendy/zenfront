import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { CartProvider } from './src/contexts/CartContext';
import RootNavigator, { navigationRef } from './src/navigation/RootNavigator';
import NotificationModal from './src/components/NotificationModal';
import { useOrderNotifications } from './src/hooks/useOrderNotifications';

import { AppState, AppStateStatus } from 'react-native';
import socketService from './src/services/socketService';

function AppContent() {
  const { notification, closeNotification } = useOrderNotifications({
    navigate: (name: string, params: any) => {
      if (navigationRef.isReady()) {
        // @ts-ignore - straightforward escape hatch for global navigation
        navigationRef.navigate(name, params);
      }
    }
  });

  // Battery Saving: Disconnect socket when app is in background
  React.useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        console.log('App active - Connecting socket');
        socketService.connect();
      } else if (nextAppState === 'background') {
        console.log('App background - Disconnecting socket to save battery');
        socketService.disconnect();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <>
      <RootNavigator />
      <StatusBar style="auto" />
      {notification && (
        <NotificationModal
          visible={!!notification}
          title={notification.title}
          message={notification.message}
          icon={notification.icon}
          type={notification.type}
          onClose={closeNotification}
          onAction={notification.onAction}
          actionText={notification.actionText}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
