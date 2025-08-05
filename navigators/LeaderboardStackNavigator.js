import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LeaderboardsScreen } from '../screens/LeaderboardsScreen';
import { LoginStackScreen } from './LoginStackNavigator'; 
import Ionicons from '@expo/vector-icons/Ionicons';

// Create the leaderboard stack navigator
const LeaderboardStack = createNativeStackNavigator();

// Define the leaderboard stack with leaderboard and login screens
export function LeaderboardStackScreen() {
  return (
    <LeaderboardStack.Navigator
      screenOptions={({ navigation }) => ({
        headerTitleStyle: { fontFamily: 'title' },
        headerRight: () => (
          <Ionicons 
            name="settings-outline" 
            size={24} 
            onPress={() => navigation.navigate('SettingsStack')} 
          />
        ),
      })}
    >
      <LeaderboardStack.Screen name="Leaderboards" component={LeaderboardsScreen} />
      <LeaderboardStack.Screen name="LoginStack" component={LoginStackScreen} options={{ headerShown: false }} />
    </LeaderboardStack.Navigator>
  );
}
