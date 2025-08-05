import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { VisualMemory } from '../../mini-games/VisualMemory';
import { AuthContext } from '../../AuthContext';

// Mocking the AuthContext
const mockUser = { username: 'testuser' };

const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: mockUser }}>
    {children}
  </AuthContext.Provider>
);

jest.useFakeTimers(); // Mock timers for handling setTimeout

describe('VisualMemory Additional Tests', () => {
    it('starts the game with the correct initial state', () => {
        const { getByText } = render(
            <AuthProvider>
                <VisualMemory />
            </AuthProvider>
        );

        expect(getByText('Score: 0')).toBeTruthy(); // Check initial score
        expect(getByText('Best: 0')).toBeTruthy(); // Check initial best score
        expect(getByText('Start')).toBeTruthy(); // Ensure the "Start" button is visible
    });

    it('hides symbols after the display phase', async () => {
        const { getByText, queryAllByTestId } = render(
            <AuthProvider>
                <VisualMemory />
            </AuthProvider>
        );

        fireEvent.press(getByText('Start')); // Start the game

        act(() => {
            jest.runAllTimers(); // Fast-forward to display phase
        });

        await waitFor(() => {
            const symbolElements = queryAllByTestId(/symbol-cell/); // Get all symbols by testID
            expect(symbolElements.length).toBeGreaterThan(0); // Ensure symbols are displayed
        });

        act(() => {
            jest.runAllTimers(); // Fast-forward to input phase
        });

        await waitFor(() => {
            const hiddenSymbols = queryAllByTestId(/symbol-cell/);
            hiddenSymbols.forEach((symbol) => {
                expect(symbol.props.style.opacity).toBeLessThan(1); // Ensure symbols are hidden
            });
        });
    });

    it('ends the game when the user selects an incorrect symbol', async () => {
        const { getByText, queryAllByTestId } = render(
            <AuthProvider>
                <VisualMemory />
            </AuthProvider>
        );

        fireEvent.press(getByText('Start')); // Start the game

        act(() => {
            jest.runAllTimers(); // Fast-forward to input phase
        });

        await waitFor(() => {
            expect(getByText('Find this symbol:')).toBeTruthy(); // Ensure it's in input phase
        });

        // Simulate selecting the last symbol (assuming it’s incorrect)
        const incorrectSymbol = queryAllByTestId(/symbol-cell/).pop();
        fireEvent.press(incorrectSymbol);

        await waitFor(() => {
            expect(getByText('Sorry, wrong symbol!')).toBeTruthy();
        });
    });

    it('resets the game after it ends', async () => {
        const { getByText, queryAllByTestId } = render(
            <AuthProvider>
                <VisualMemory />
            </AuthProvider>
        );

        fireEvent.press(getByText('Start')); // Start the game

        act(() => {
            jest.runAllTimers(); // Fast-forward to input phase
        });

        await waitFor(() => {
            expect(getByText('Find this symbol:')).toBeTruthy();
        });

        // Simulate incorrect symbol selection
        const incorrectSymbol = queryAllByTestId(/symbol-cell/).pop();
        fireEvent.press(incorrectSymbol);

        await waitFor(() => {
            expect(getByText('Game Over!')).toBeTruthy();
        });

        fireEvent.press(getByText('Play Again')); // Reset the game

        await waitFor(() => {
            expect(getByText('Score: 0')).toBeTruthy(); // Ensure score is reset
            expect(getByText('Start')).toBeTruthy(); // Ensure the "Start" button is visible again
        });
    });
});
