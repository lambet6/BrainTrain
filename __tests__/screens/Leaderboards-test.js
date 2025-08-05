import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { LeaderboardsScreen } from '../../screens/LeaderboardsScreen';
import { AuthContext } from '../../AuthContext';

const mockAuthContext = {
  user: { username: 'testuser' },
};

describe('LeaderboardsScreen', () => {
  it('renders leaderboards screen correctly', () => {
    const { getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <LeaderboardsScreen />
      </AuthContext.Provider>
    );

    expect(getByText('Best of the Best')).toBeTruthy();
    expect(getByText('Numerical Memory')).toBeTruthy();
  });

  it('allows user to switch game modes', () => {
    const { getByText } = render(
      <AuthContext.Provider value={mockAuthContext}>
        <LeaderboardsScreen />
      </AuthContext.Provider>
    );

    fireEvent.press(getByText('Reaction Time'));
    expect(getByText('Reaction Time')).toBeTruthy(); // Check if the title changes
  });
});
