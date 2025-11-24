import React, { useEffect } from 'react';
import { configureHttpClient } from './src/lib/http-client-config';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { I18nextProvider } from 'react-i18next';
import i18n from './src/utils/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';

function App(): React.JSX.Element {
  // Configure HTTP client on app startup
  useEffect(() => {
    configureHttpClient();
  }, []);

  return (
    <SafeAreaProvider>
      <I18nextProvider i18n={i18n}>
        <NavigationContainer>
          <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
          <RootNavigator />
        </NavigationContainer>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}

export default App;










