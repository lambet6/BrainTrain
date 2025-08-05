import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Ionicons from '@expo/vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AuthProvider } from './AuthContext';
import { EncodeSans_400Regular, useFonts } from '@expo-google-fonts/encode-sans';
import { LifeSavers_800ExtraBold, LifeSavers_700Bold } from '@expo-google-fonts/life-savers';
import * as SplashScreen from 'expo-splash-screen';
import { SettingsStackScreen } from './navigators/SettingsStackNavigator';
import { TabNavigatorScreen } from './navigators/TabNavigator';

// Prevent splash screen from auto-hiding while fonts are loading
SplashScreen.preventAutoHideAsync();

// Define the main navigation stack
const AppStack = createNativeStackNavigator();

export default function App() {
  // Load custom fonts using the useFonts hook
  const [fontsLoaded] = useFonts({
    title: LifeSavers_800ExtraBold,
    subTitle: LifeSavers_700Bold,
    regular: EncodeSans_400Regular,
  });

  // Hide the splash screen once fonts are loaded and set default font for Text component
  useEffect(() => {
    async function hideSplashScreen() {
      if (fontsLoaded) {
        if (Text.defaultProps == null) Text.defaultProps = {};
        Text.defaultProps.style = { fontFamily: 'regular' }; // Set default font for all Text components
        await SplashScreen.hideAsync(); // Hide the splash screen
      }
    }

    hideSplashScreen();
  }, [fontsLoaded]);

  // Render a loading screen (hourglass icon) if fonts are not yet loaded
  if (!fontsLoaded) {
    return (
      <SafeAreaView style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Ionicons name="hourglass" size={32} color="gray" />
      </SafeAreaView>
    );
  }

  // Main app rendering once fonts are loaded
  return (
    <AuthProvider>
      <SafeAreaView style={{ flex: 1 }}>
        <NavigationContainer>
          <AppStack.Navigator screenOptions={{ headerShown: false }}>
            <AppStack.Screen name="TabNavigator" component={TabNavigatorScreen} />
            <AppStack.Screen name="SettingsStack" component={SettingsStackScreen} />
          </AppStack.Navigator>
        </NavigationContainer>
        <StatusBar style="dark" /> 
      </SafeAreaView>
    </AuthProvider>
  );
}
