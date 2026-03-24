import React from 'react';
import { Provider as PaperProvider, DefaultTheme } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import InternetInfo from './src/common/CheckNet';
import AppBackground from './src/common/AppBackground';


const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: '#2B4E48',
    background: '#ffffff',
    surface: '#ffffff',
    text: '#000000',
    placeholder: '#666666',
  },
  roundness: 8,
};


export default function App() {
  return (
      
    <SafeAreaProvider>
       <StatusBar
    translucent
    backgroundColor="transparent"
    barStyle="dark-content"
  />
      <InternetInfo>
        <PaperProvider theme={theme}>
           <AppBackground>
            <AppNavigator />
          </AppBackground>
        </PaperProvider>
      </InternetInfo>
    </SafeAreaProvider>
  );
}
