import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SettingsScreen } from '../screens/SettingsScreen';
import { LoginStackScreen } from './LoginStackNavigator'; 

// Create the settings stack navigator
const SettingsStack = createNativeStackNavigator();

// Define the settings stack with settings and login screens
export function SettingsStackScreen() {
  return (
    <SettingsStack.Navigator>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
      <SettingsStack.Screen name="LoginStack" component={LoginStackScreen} options={{ headerShown: false }} />
    </SettingsStack.Navigator>
  );
}
