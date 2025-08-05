import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { ReactionTime } from '../../mini-games/ReactionTime';
import { AuthContext } from '../../AuthContext';

// Mocking the AuthContext
const mockUser = { username: 'testuser' };

const AuthProvider = ({ children }) => (
  <AuthContext.Provider value={{ user: mockUser }}>
    {children}
  </AuthContext.Provider>
);

jest.useFakeTimers(); // Mock timers for handling setTimeout

describe('ReactionTime Component', () => {
    it('renders without crashing', () => {
        const { getByText } = render(
            <AuthProvider>
                <ReactionTime />
            </AuthProvider>
        );

        expect(getByText('Start')).toBeTruthy(); // Check if the Start button is rendered
    });

    it('starts the game and displays the first circle', async () => {
        const { getByText, queryByTestId } = render(
            <AuthProvider>
                <ReactionTime />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start'));

        // Fast-forward timers to display the first circle
        act(() => {
            jest.runAllTimers();
        });

        // Wait for the first circle to appear
        await waitFor(() => {
            const circleElement = queryByTestId('reaction-circle');
            expect(circleElement).toBeTruthy(); // Check if the first circle is visible
        });
    });

    it('increments score when a circle is clicked', async () => {
        const { getByText, queryByTestId } = render(
            <AuthProvider>
                <ReactionTime />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start'));

        // Fast-forward timers to display the first circle
        act(() => {
            jest.runAllTimers();
        });

        // Wait for the circle to appear
        await waitFor(() => {
            const circleElement = queryByTestId('reaction-circle');
            expect(circleElement).toBeTruthy(); // Circle is displayed
        });

        // Simulate clicking the circle
        const circleTouchable = queryByTestId('reaction-circle');
        fireEvent.press(circleTouchable);

        // Fast-forward timers to allow score update
        act(() => {
            jest.runAllTimers();
        });

        // Check if the score has incremented
        expect(getByText('Score: 1')).toBeTruthy(); // Score should now be 1
    });

    it('finishes the game after the maximum number of circles', async () => {
        const { getByText, queryByTestId } = render(
            <AuthProvider>
                <ReactionTime />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start'));

        // Fast-forward through all the circles
        for (let i = 0; i < 5; i++) {
            act(() => {
                jest.runAllTimers(); // Fast-forward to display next circle
            });

            await waitFor(() => {
                const circleElement = queryByTestId('reaction-circle');
                if (circleElement) {
                    fireEvent.press(circleElement); // Simulate circle click
                }
            });
        }

        // Game should be finished
        await waitFor(() => {
            expect(getByText('Game Over!')).toBeTruthy(); // Game should end after all circles
        });
    });

    it('resets the game after it finishes', async () => {
        const { getByText, queryByTestId } = render(
            <AuthProvider>
                <ReactionTime />
            </AuthProvider>
        );

        // Start the game
        fireEvent.press(getByText('Start'));

        // Fast-forward to the end of the game
        for (let i = 0; i < 5; i++) {
            act(() => {
                jest.runAllTimers();
            });

            await waitFor(() => {
                const circleElement = queryByTestId('reaction-circle');
                if (circleElement) {
                    fireEvent.press(circleElement);
                }
            });
        }

        // Game should end
        await waitFor(() => {
            expect(getByText('Game Over!')).toBeTruthy();
        });

        // Reset the game
        fireEvent.press(getByText('Play Again'));

        // Ensure the game is reset
        await waitFor(() => {
            expect(getByText('Score: 0')).toBeTruthy(); // Score should reset to 0
            expect(getByText('Start')).toBeTruthy(); // Start button should reappear
        });
    });
});
