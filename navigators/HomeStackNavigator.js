import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Animated } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { HomeScreen } from '../screens/HomeScreen';
import { ReactionTime } from '../mini-games/ReactionTime';
import { NumericalMemory } from '../mini-games/NumericalMemory';
import { VisualMemory } from '../mini-games/VisualMemory';
import { MazeSolver } from '../mini-games/MazeSolver';

// Create the home stack navigator
const HomeStack = createNativeStackNavigator();

// Define the home stack with multiple mini-game screens
export function HomeStackScreen() {
  const scrollY = new Animated.Value(0); // Track scroll position

  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 500],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <HomeStack.Navigator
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
      <HomeStack.Screen
        name="Home"
        children={(props) => <HomeScreen {...props} scrollY={scrollY} />}
      />
      <HomeStack.Screen name="Reaction Time" component={ReactionTime} />
      <HomeStack.Screen name="Numerical Memory" component={NumericalMemory} />
      <HomeStack.Screen name="Visual Memory" component={VisualMemory} />
      <HomeStack.Screen name="Maze Solver" component={MazeSolver} />
    </HomeStack.Navigator>
  );
}
