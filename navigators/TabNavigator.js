import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeStackScreen } from './HomeStackNavigator';
import { ProgressStackScreen } from './ProgressStackNavigator';
import { LeaderboardStackScreen } from './LeaderboardStackNavigator';
import Ionicons from '@expo/vector-icons/Ionicons';

// Create the bottom tab navigator
const Tab = createBottomTabNavigator();

// Define the main tab navigation with home, progress, and leaderboard tabs
export function TabNavigatorScreen() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarLabelStyle: { fontFamily: 'title' },
        tabBarLabel:
          route.name === 'HomeStack' ? 'Home' :
          route.name === 'LeaderboardsStack' ? 'Leaderboards' :
          route.name === 'ProgressStack' ? 'Progress' : '',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'HomeStack') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'LeaderboardsStack') {
            iconName = focused ? 'podium' : 'podium-outline';
          } else if (route.name === 'ProgressStack') {
            iconName = focused ? 'pie-chart' : 'pie-chart-outline';
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: 'tomato',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen name="HomeStack" component={HomeStackScreen} />
      <Tab.Screen name="LeaderboardsStack" component={LeaderboardStackScreen} />
      <Tab.Screen name="ProgressStack" component={ProgressStackScreen} />
    </Tab.Navigator>
  );
}
