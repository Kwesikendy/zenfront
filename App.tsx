import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/contexts/AuthContext';
import { CartProvider } from './src/contexts/CartContext';
import RootNavigator, { navigationRef } from './src/navigation/RootNavigator';
import NotificationModal from './src/components/NotificationModal';
import { useOrderNotifications } from './src/hooks/useOrderNotifications';

function AppContent() {
  const { notification, closeNotification } = useOrderNotifications({
    navigate: (name: string, params: any) => {
      if (navigationRef.isReady()) {
        // @ts-ignore - straightforward escape hatch for global navigation
        navigationRef.navigate(name, params);
      }
    }
  });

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
