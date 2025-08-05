import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { HomeScreen } from '../../screens/HomeScreen';
import { NavigationContainer } from '@react-navigation/native';

describe('HomeScreen', () => {
  it('renders HomeScreen correctly', () => {
    const { getByText } = render(
      <NavigationContainer>
        <HomeScreen />
      </NavigationContainer>
    );

    expect(getByText('Welcome')).toBeTruthy();
    expect(getByText('Fun, quick exercises to sharpen your cognitive skills')).toBeTruthy();
  });

  it('navigates to a game when a game is clicked', () => {
    const { getByText } = render(
      <NavigationContainer>
        <HomeScreen />
      </NavigationContainer>
    );

    fireEvent.press(getByText('Reaction Time'));
    // Verify if the game navigation was called (mock this in a real app)
  });
});
