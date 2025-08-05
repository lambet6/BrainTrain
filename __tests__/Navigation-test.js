import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { LoginStackScreen } from '../navigators/LoginStackNavigator';
import { TabNavigatorScreen } from '../navigators/TabNavigator';
import { HomeStackScreen } from '../navigators/HomeStackNavigator';
import { LeaderboardStackScreen } from '../navigators/LeaderboardStackNavigator';
import { ProgressStackScreen } from '../navigators/ProgressStackNavigator';

describe('Navigation Tests', () => {

  it('should navigate from Login to Register', () => {
    const { getByText } = render(
      <NavigationContainer>
        <LoginStackScreen />
      </NavigationContainer>
    );
    expect(getByText('Login')).toBeTruthy();
    fireEvent.press(getByText('Go to Register'));
    expect(getByText('Register')).toBeTruthy();
  });

  it('should navigate between tabs (Home, Leaderboards, Progress)', () => {
    const { getByText } = render(
      <NavigationContainer>
        <TabNavigatorScreen />
      </NavigationContainer>
    );
    expect(getByText('Home')).toBeTruthy();
    fireEvent.press(getByText('Leaderboards'));
    expect(getByText('Leaderboards')).toBeTruthy();
    fireEvent.press(getByText('Progress'));
    expect(getByText('Progress')).toBeTruthy();
  });

  it('should navigate from Home to Reaction Time game', () => {
    const { getByText } = render(
      <NavigationContainer>
        <HomeStackScreen />
      </NavigationContainer>
    );
    expect(getByText('Welcome to the Home Screen')).toBeTruthy();
    fireEvent.press(getByText('Play Reaction Time'));
    expect(getByText('Reaction Time Game')).toBeTruthy();
  });

  it('should navigate from Leaderboards to Settings', () => {
    const { getByText } = render(
      <NavigationContainer>
        <LeaderboardStackScreen />
      </NavigationContainer>
    );
    expect(getByText('Leaderboards')).toBeTruthy();
    fireEvent.press(getByText('Settings'));
    expect(getByText('Settings')).toBeTruthy();
  });

  it('should navigate to Settings from Progress screen', () => {
    const { getByText } = render(
      <NavigationContainer>
        <ProgressStackScreen />
      </NavigationContainer>
    );
    expect(getByText('Progress Overview')).toBeTruthy();
    fireEvent.press(getByText('Settings'));
    expect(getByText('Settings')).toBeTruthy();
  });
});
