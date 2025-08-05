import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Animated } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ProgressScreen } from '../screens/ProgressScreen'; 

// Create the progress stack navigator
const ProgressStack = createNativeStackNavigator();

// Define the progress stack with animated header and progress screen
export function ProgressStackScreen() {
  const scrollY = new Animated.Value(0); // Track scroll position
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 500],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <ProgressStack.Navigator
      screenOptions={({ navigation }) => ({
        headerTransparent: true,
        headerTitleStyle: { fontFamily: 'title' },
        headerRight: () => (
          <Ionicons 
            name="settings-outline" 
            size={24} 
            onPress={() => navigation.navigate('SettingsStack')} 
          />
        ),
        headerBackground: () => (
          <Animated.View
            style={{
              flex: 1,
              backgroundColor: 'white',
              opacity: headerOpacity, // Animate header opacity based on scroll
            }}
          />
        ),
      })}
    >
      <ProgressStack.Screen
        name="Progress"
        children={(props) => <ProgressScreen {...props} scrollY={scrollY} />}
      />
    </ProgressStack.Navigator>
  );
}
