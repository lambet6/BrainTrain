import React, { useState, useEffect, useContext, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { PanGestureHandler, GestureHandlerRootView, State } from 'react-native-gesture-handler';
import { getData as getServerData, storeData as storeServerData } from './utilities/StoreScoresNetwork';
import { getLocalData, storeLocalData } from './utilities/StoreScores';
import { AuthContext } from '../AuthContext';
import { gameStyles } from './GameStyles';
import { containerStyles, textStyles } from '../AppStyles';

export function MazeSolver() {
  const { user } = useContext(AuthContext);
  const [gameState, setGameState] = useState('waiting'); // Game states: 'waiting', 'playing', 'finished'
  const [maze, setMaze] = useState([]); // Maze structure
  const [playerPosition, setPlayerPosition] = useState({ x: 0, y: 0 }); // Track the player's position
  const [score, setScore] = useState(0); // Track the time taken to solve the maze
  const [bestScore, setBestScore] = useState(0); // Track the best score (fastest time)
  const [scoreHist, setScoreHist] = useState([]); // Store score history
  const mazeSize = 10; // Define the size of the maze
  const swipeThreshold = 20; // Minimum movement threshold to register a swipe
  const timerRef = useRef(null); // Reference to track the timer

  // Load the best score and score history from storage (server or local)
  useEffect(() => {
    const loadData = async () => {
      if (gameState === 'waiting') {
        let history;
        if (user) {
          history = await getServerData(user.username, "Maze Solver");
        } else {
          history = await getLocalData("Maze Solver");
        }
        if (history) {
          setBestScore(history["Best Score"]);
          setScoreHist(history["Score History"]);
        }
      }
    };
    loadData();
  }, [gameState, user]);

  // Generate a random maze
  const generateMaze = (size) => {
    const maze = Array(size).fill(null).map(() => Array(size).fill(1)); // Initialize maze filled with walls
    const stack = [{ x: 0, y: 0 }];
    const visited = Array(size).fill(null).map(() => Array(size).fill(false));
    visited[0][0] = true;
    maze[0][0] = 0; // Set starting position (0, 0) as open

    const directions = [
      { x: 0, y: -1 }, // Up
      { x: 0, y: 1 },  // Down
      { x: -1, y: 0 }, // Left
      { x: 1, y: 0 },  // Right
    ];

    // Depth-first search to carve a path through the maze
    while (stack.length > 0) {
      const current = stack.pop();
      const { x, y } = current;

      // Shuffle directions for randomness
      const shuffledDirections = directions.sort(() => Math.random() - 0.5);

      for (const direction of shuffledDirections) {
        const newX = x + direction.x * 2;
        const newY = y + direction.y * 2;

        if (newX >= 0 && newY >= 0 && newX < size && newY < size && !visited[newY][newX]) {
          visited[newY][newX] = true;
          maze[newY][newX] = 0; // Create a path
          maze[y + direction.y][x + direction.x] = 0; // Carve a passage between cells
          stack.push({ x: newX, y: newY });
        }
      }
    }

    // Ensure the goal (bottom-right corner) is reachable
    const ensureReachable = [
      { x: size - 2, y: size - 1 }, // Left of the goal
      { x: size - 1, y: size - 2 }, // Above the goal
    ];
    ensureReachable.forEach(({ x, y }) => {
      if (maze[y] && maze[y][x] === 1) {
        maze[y][x] = 0; // Open walls next to the goal if needed
      }
    });
    maze[size - 1][size - 1] = 0; // Ensure goal is open
    return maze;
  };

  // Start the game by generating a new maze and starting the timer
  const startGame = () => {
    const newMaze = generateMaze(mazeSize);
    setMaze(newMaze);
    setPlayerPosition({ x: 0, y: 0 });
    setScore(0); // Reset the timer
    setGameState('playing');
    
    // Start the timer
    timerRef.current = setInterval(() => {
      setScore(prevTime => prevTime + 1); // Increment score every second
    }, 1000);
  };

  // Handle movement based on the swipe direction
  const handleMove = (direction) => {
    if (gameState !== 'playing') return;

    const newPos = { ...playerPosition };
    if (direction === 'up' && newPos.y > 0) newPos.y--;
    if (direction === 'down' && newPos.y < mazeSize - 1) newPos.y++;
    if (direction === 'left' && newPos.x > 0) newPos.x--;
    if (direction === 'right' && newPos.x < mazeSize - 1) newPos.x++;

    if (maze[newPos.y][newPos.x] !== 1) { // Check if the new position is not a wall
      setPlayerPosition(newPos);

      // Check if the player has reached the goal
      if (newPos.x === mazeSize - 1 && newPos.y === mazeSize - 1) {
        finishGame();
      }
    }
  };

  // Finish the game by stopping the timer and checking for a best score
  const finishGame = () => {
    clearInterval(timerRef.current); // Stop the timer
    setGameState('finished');
    
    // Update the best score if the current score is better
    if (score < bestScore || bestScore === 0) {
      setBestScore(score);
      const updatedHistory = [...scoreHist, score].slice(-10); // Update the history with the last 10 scores
      setScoreHist(updatedHistory);
      if (user) {
        storeServerData(user.username, "Maze Solver", {
          "Best Score": score,
          "Score History": updatedHistory,
        });
      } else {
        storeLocalData("Maze Solver", {
          "Best Score": score,
          "Score History": updatedHistory,
        });
      }
    }
  };

  // Reset the game to the waiting state
  const resetGame = () => {
    setGameState('waiting');
    clearInterval(timerRef.current); // Clear the timer
  };

  // Handle the swipe gesture to move the player
  const onGestureEvent = () => {
    // Empty handler to listen for swipe gestures
  };

  // Detect the swipe direction and call the corresponding move function
  const onHandlerStateChange = (event) => {
    if (event.nativeEvent.state === State.END) {
      const { translationX, translationY } = event.nativeEvent;

      // Detect the primary swipe direction (horizontal or vertical)
      if (Math.abs(translationX) > Math.abs(translationY)) {
        if (Math.abs(translationX) > swipeThreshold) {
          translationX > 0 ? handleMove('right') : handleMove('left');
        }
      } else {
        if (Math.abs(translationY) > swipeThreshold) {
          translationY > 0 ? handleMove('down') : handleMove('up');
        }
      }
    }
  };

  // Render the maze grid
  const renderMaze = () => {
    return maze.map((row, rowIndex) => (
      <View key={rowIndex} style={styles.row}>
        {row.map((cell, colIndex) => (
          <View
            key={colIndex}
            testID={`maze-cell-${rowIndex}-${colIndex}`} // Add testID for each cell (for testing purposes)
            style={[
              styles.cell,
              cell === 1 ? styles.wall : (rowIndex === mazeSize - 1 && colIndex === mazeSize - 1) ? styles.goal : styles.path, // Goal cell is green
              playerPosition.x === colIndex && playerPosition.y === rowIndex ? styles.player : null, // Highlight player position
            ]}
          />
        ))}
      </View>
    ));
  };

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {/* Waiting state: show intro and start button */}
      {gameState === 'waiting' && (
        <View style={containerStyles.container}>
          <View style={gameStyles.scoresContainer}>
            <Text style={gameStyles.score}>Best Time: {bestScore}s</Text>
          </View>
          <View style={[gameStyles.gameArea, { width: '100%' }]}>
            <Text style={textStyles.subTitle}>
              Welcome to the Maze Solver game. Swipe left, right, up, and down to reach the goal. Hurry!
            </Text>
            <TouchableOpacity onPress={startGame} style={gameStyles.startButton}>
              <Text style={gameStyles.startButtonText}>Start Game</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Playing state: show the maze and allow swiping */}
      {gameState === 'playing' && (
        <PanGestureHandler onGestureEvent={onGestureEvent} onHandlerStateChange={onHandlerStateChange}>
          <View style={containerStyles.container}>
            <View style={gameStyles.scoresContainer}>
              <Text style={gameStyles.score}>Time: {score}s</Text>
              <Text style={gameStyles.score}>Best Time: {bestScore}s</Text>
            </View>
            <View style={styles.mazeContainer}>{renderMaze()}</View>
          </View>
        </PanGestureHandler>
      )}

      {/* Finished state: show final score and option to play again */}
      {gameState === 'finished' && (
        <View style={[containerStyles.container]}>
          <View style={[gameStyles.results, { height: '40%', justifyContent: 'center' }]}>
            <Text style={[gameStyles.resultText]}>Congratulations! You solved the maze.</Text>
            <Text style={gameStyles.resultText}>Time: {score}s</Text>
            <TouchableOpacity onPress={resetGame} style={gameStyles.startButton}>
              <Text style={gameStyles.startButtonText}>Play Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  mazeContainer: {
    flexDirection: 'column',
    alignItems: 'center',
    marginVertical: 20,
    borderRadius: 20,
    padding: 10,
    paddingVertical: 50,
    borderColor: 'black',
    borderWidth: 5,
    backgroundColor: '#ffcc80', // Light orange background
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 35,
    height: 35,
    margin: 2,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10, // Rounded corners for the cells
  },
  path: {
    backgroundColor: '#ffe0b2', // Path color
    borderWidth: 2,
    borderColor: '#8d6e63', // Light brown border
  },
  wall: {
    backgroundColor: '#8d6e63', // Darker brown for walls
    borderWidth: 2,
    borderColor: 'black',
  },
  player: {
    backgroundColor: '#ff5722', // Bright orange for the player
    borderWidth: 2,
    borderColor: 'black',
  },
  goal: {
    backgroundColor: 'green', // Green for the goal cell
    borderWidth: 2,
    borderColor: 'black',
  },
});
