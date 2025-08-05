import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { MazeSolver } from '../../mini-games/MazeSolver';
import { AuthContext } from '../../AuthContext';

// Mocking the AuthContext
const mockUser = { username: 'testuser' };

const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: mockUser }}>
    {children}
  </AuthContext.Provider>
);

jest.useFakeTimers(); // Mock timers for handling setInterval and setTimeout

describe('MazeSolver Component', () => {
    it('renders without crashing', () => {
        const { getByText } = render(
            <AuthProvider>
                <MazeSolver />
            </AuthProvider>
        );

        expect(getByText('Start Game')).toBeTruthy(); // Check if the Start Game button is rendered
    });

    it('starts the game and generates the maze', async () => {
        const { getByText, getByTestId } = render(
            <AuthProvider>
                <MazeSolver />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start Game'));

        // Wait for the maze to generate
        await waitFor(() => {
            const mazeCell = getByTestId('maze-cell-0-0'); // Assuming a testID is added for maze cells
            expect(mazeCell).toBeTruthy(); // Check if the first cell of the maze is rendered
        });
    });

    it('moves the player within the maze', async () => {
        const { getByText, getByTestId } = render(
            <AuthProvider>
                <MazeSolver />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start Game'));

        // Wait for the maze to generate
        await waitFor(() => {
            const mazeCell = getByTestId('maze-cell-0-0');
            expect(mazeCell).toBeTruthy(); // First cell of the maze is rendered
        });

        // Simulate moving the player (assuming gesture-based movement)
        act(() => {
            fireEvent(getByTestId('maze-swipe-area'), 'onGestureEvent', {
                nativeEvent: { translationX: 100, translationY: 0 }, // Simulate a right swipe
            });
        });

        // Check that the player has moved to the expected position
        await waitFor(() => {
            const playerCell = getByTestId('maze-cell-1-0'); // Assuming the player moved to this position
            expect(playerCell).toContainElement(getByTestId('player')); // Ensure the player is now in the new cell
        });
    });

    it('ends the game when the player reaches the goal', async () => {
        const { getByText, getByTestId } = render(
            <AuthProvider>
                <MazeSolver />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start Game'));

        // Wait for the maze to generate
        await waitFor(() => {
            const mazeCell = getByTestId('maze-cell-0-0');
            expect(mazeCell).toBeTruthy(); // Maze generated
        });

        // Move the player to the goal (simulating multiple swipes)
        // Simulate moving to the right and down to reach the goal
        act(() => {
            fireEvent(getByTestId('maze-swipe-area'), 'onGestureEvent', {
                nativeEvent: { translationX: 100, translationY: 0 }, // Right swipe
            });
            fireEvent(getByTestId('maze-swipe-area'), 'onGestureEvent', {
                nativeEvent: { translationX: 0, translationY: 100 }, // Down swipe
            });
        });

        // Wait for the game to detect the player reached the goal
        await waitFor(() => {
            expect(getByText('Congratulations! You solved the maze.')).toBeTruthy();
        });
    });

    it('resets the game after it finishes', async () => {
        const { getByText } = render(
            <AuthProvider>
                <MazeSolver />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start Game'));

        // Move to the goal and finish the game
        act(() => {
            fireEvent(getByTestId('maze-swipe-area'), 'onGestureEvent', {
                nativeEvent: { translationX: 100, translationY: 100 }, // Move to the goal
            });
        });

        // Wait for the game to finish
        await waitFor(() => {
            expect(getByText('Congratulations! You solved the maze.')).toBeTruthy();
        });

        // Reset the game
        fireEvent.press(getByText('Play Again'));

        // Check if the game has been reset
        await waitFor(() => {
            expect(getByText('Start Game')).toBeTruthy(); // Start button should be visible again
        });
    });
});
