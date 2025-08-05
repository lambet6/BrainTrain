import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { RegisterScreen } from '../../screens/RegisterScreen';
import { NavigationContainer } from '@react-navigation/native';
import { AuthContext } from '../../AuthContext';

const mockLogin = jest.fn();

const mockAuthContext = {
  login: mockLogin,
};

describe('RegisterScreen', () => {
  it('renders registration screen correctly', () => {
    const { getByPlaceholderText, getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <NavigationContainer>
          <RegisterScreen />
        </NavigationContainer>
      </AuthContext.Provider>
    );

    expect(getByPlaceholderText('Username')).toBeTruthy();
    expect(getByPlaceholderText('Password')).toBeTruthy();
    expect(getByPlaceholderText('Confirm Password')).toBeTruthy();
    expect(getByText('Register')).toBeTruthy();
  });

  it('handles register button press', async () => {
    const { getByPlaceholderText, getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <NavigationContainer>
          <RegisterScreen />
        </NavigationContainer>
      </AuthContext.Provider>
    );

    fireEvent.changeText(getByPlaceholderText('Username'), 'testuser');
    fireEvent.changeText(getByPlaceholderText('Password'), 'password');
    fireEvent.changeText(getByPlaceholderText('Confirm Password'), 'password');
    fireEvent.press(getByText('Register'));

    // Verify that registration process is initiated
    expect(mockLogin).toHaveBeenCalledWith({ username: 'testuser' });
  });
});
