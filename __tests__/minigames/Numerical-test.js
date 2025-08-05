import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NumericalMemory } from '../../mini-games/NumericalMemory';
import { AuthContext } from '../../AuthContext';

// Mocking the AuthContext
const mockUser = { username: 'testuser' };

const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: mockUser }}>
    {children}
  </AuthContext.Provider>
);

jest.useFakeTimers(); // Mock timers for handling setTimeout

describe('NumericalMemory Component', () => {
    it('renders without crashing', () => {
        const { getByText } = render(
            <AuthProvider>
                <NumericalMemory />
            </AuthProvider>
        );
        expect(getByText('Start')).toBeTruthy(); // Check if Start button renders
    });

    it('displays a sequence of numbers, then transitions to the input phase', async () => {
        const { getByText, queryAllByText, getByTestId } = render(
            <AuthProvider>
                <NumericalMemory />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start'));

        // Fast-forward timers for the sequence generation phase
        act(() => {
            jest.runAllTimers(); // Simulates all timers including sequence display delays
        });

        // Wait for the game to display the sequence of numbers
        await waitFor(() => {
            const numberElements = queryAllByText(/[0-9]/); // Match any numbers on screen
            expect(numberElements.length).toBeGreaterThan(0); // Ensure numbers are displayed
        });

        // Wait for the game to transition to the input phase and display "Enter the sequence"
        await waitFor(() => {
            expect(getByText('Enter the sequence:')).toBeTruthy();
        }, { timeout: 4000 }); 
    });
});
