import React from 'react';
import { render, waitFor } from '@testing-library/react-native';
import { ProgressScreen } from '../screens/ProgressScreen';
import { AuthContext } from '../AuthContext';

const mockAuthContext = {
    user: { username: 'testuser' },
  };
  
  // Mock data for ProgressScreen
  const mockProgressData = {
    'Numerical Memory': {
      'Best Score': 100,
      'Score History': [20, 40, 60, 80, 100],
    },
    'Reaction Time': {
      'Best Score': 0.5,
      'Score History': [0.8, 0.7, 0.6, 0.5],
    },
  };
  
  // Mock empty data
  const mockEmptyData = {};
  
  describe('ProgressScreen - Additional Tests', () => {
    it('renders progress data for games correctly', async () => {
      const mockContextWithData = {
        ...mockAuthContext,
        getProgressData: jest.fn(() => mockProgressData),
      };
  
      const { getByText } = render(
        <AuthContext.Provider value={mockContextWithData}>
          <ProgressScreen />
        </AuthContext.Provider>
      );
  
      // Check if game titles and progress data are rendered
      await waitFor(() => {
        expect(getByText('Numerical Memory')).toBeTruthy();
        expect(getByText('Best Score: 100 pts')).toBeTruthy();
        expect(getByText('Average Score: 60.00 pts')).toBeTruthy();
  
        expect(getByText('Reaction Time')).toBeTruthy();
        expect(getByText('Best Time: 0.5 s')).toBeTruthy();
        expect(getByText('Average Time: 0.65 s')).toBeTruthy();
      });
    });
  
    it('displays "No data available" when no progress data exists', async () => {
      const mockContextWithEmptyData = {
        ...mockAuthContext,
        getProgressData: jest.fn(() => mockEmptyData),
      };
  
      const { getByText } = render(
        <AuthContext.Provider value={mockContextWithEmptyData}>
          <ProgressScreen />
        </AuthContext.Provider>
      );
  
      // Check if "No data available" is displayed for all games
      await waitFor(() => {
        expect(getByText('No data available')).toBeTruthy();
      });
    });
  });