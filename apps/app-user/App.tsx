import React, { useEffect } from 'react';
import { configureHttpClient } from './src/lib/http-client-config';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { I18nextProvider } from 'react-i18next';
import { QueryClientProvider } from '@tanstack/react-query';
import i18n from './src/utils/i18n';
import { queryClient } from './src/lib/queryClient';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';

function App(): React.JSX.Element {
  // Configure HTTP client on app startup
  useEffect(() => {
    configureHttpClient();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <SafeAreaProvider>
        <I18nextProvider i18n={i18n}>
          <NavigationContainer>
            <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
            <RootNavigator />
          </NavigationContainer>
        </I18nextProvider>
      </SafeAreaProvider>
    </QueryClientProvider>
  );
}

export default App;










