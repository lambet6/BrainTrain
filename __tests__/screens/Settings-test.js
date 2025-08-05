import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { SettingsScreen } from '../../screens/SettingsScreen';
import { AuthContext } from '../../AuthContext';

const mockAuthContext = {
  user: { username: 'testuser' },
  logout: jest.fn(),
};

describe('SettingsScreen', () => {
  it('renders settings screen correctly', () => {
    const { getByText, getByPlaceholderText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <SettingsScreen />
      </AuthContext.Provider>
    );

    expect(getByText('Your Details')).toBeTruthy();
    expect(getByPlaceholderText('New Username')).toBeTruthy();
  });

  it('allows user to logout', () => {
    const { getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <SettingsScreen />
      </AuthContext.Provider>
    );

    fireEvent.press(getByText('Sign out'));
    expect(mockAuthContext.logout).toHaveBeenCalled();
  });
});
