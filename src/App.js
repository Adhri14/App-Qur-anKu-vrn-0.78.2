/* eslint-disable react/jsx-filename-extension */
import { NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { Theme } from './components';
import Route from './routes';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

const App = () => {
  return (
    <Theme>
      <NavigationContainer>
        <Route />
      </NavigationContainer>
    </Theme>
  );
};

export default App;
