import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { LoginScreen } from '../../screens/LoginScreen';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from '../../AuthContext';

const mockLogin = jest.fn();

const mockAuthContext = {
  user: null,
  login: mockLogin,
  logout: jest.fn(),
};

describe('LoginScreen', () => {
  it('renders login screen correctly', () => {
    const { getByPlaceholderText, getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <NavigationContainer>
          <LoginScreen />
        </NavigationContainer>
      </AuthContext.Provider>
    );

    expect(getByPlaceholderText('Username')).toBeTruthy();
    expect(getByPlaceholderText('Password')).toBeTruthy();
    expect(getByText('Login')).toBeTruthy();
    expect(getByText('Not registered?')).toBeTruthy();
  });

  it('handles login button press', () => {
    const { getByPlaceholderText, getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <NavigationContainer>
          <LoginScreen />
        </NavigationContainer>
      </AuthContext.Provider>
    );

    fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(getByPlaceholderText('Password'), 'password');
    fireEvent.press(getByText('Login'));

    expect(mockLogin).toHaveBeenCalledWith({ username: 'testuser' });
  });
});
