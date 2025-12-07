import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { I18nextProvider } from 'react-i18next';
import i18n from './src/utils/i18n';
import { RootNavigator } from './src/navigation/RootNavigator';
import { StatusBar } from 'react-native';
import { colors } from './lib/tokens';

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <I18nextProvider i18n={i18n}>
        <NavigationContainer>
          <StatusBar barStyle="dark-content" backgroundColor={colors.background.primary} />
          <RootNavigator />
        </NavigationContainer>
      </I18nextProvider>
    </SafeAreaProvider>
  );
}

export default App;





