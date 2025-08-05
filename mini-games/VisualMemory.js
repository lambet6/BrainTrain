import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { getData as getServerData, storeData as storeServerData } from './utilities/StoreScoresNetwork';
import { getLocalData, storeLocalData } from './utilities/StoreScores';
import { AuthContext } from '../AuthContext'; 
import { gameStyles } from './GameStyles';
import { buttonStyles, containerStyles, textStyles } from '../AppStyles';

export function VisualMemory() {
  const { user } = useContext(AuthContext);
  const [gameState, setGameState] = useState('waiting'); // 'waiting', 'displaying', 'input', 'finished'
  const [symbols, setSymbols] = useState([]); // The colors of the symbols
  const [revealedSymbols, setRevealedSymbols] = useState([]); // Track which symbols are revealed
  const [shuffledPositions, setShuffledPositions] = useState([]); // Shuffled positions of the symbols
  const [currentSymbolIndex, setCurrentSymbolIndex] = useState(0); // Index of the current symbol to find
  const [bestScore, setBestScore] = useState(0); // Track the best score
  const [currentScore, setCurrentScore] = useState(0); // Track the current score
  const [scoreHist, setScoreHist] = useState([]); // Store the score history
  const [currentLength, setCurrentLength] = useState(3); // Start with 3 symbols
  const [scales, setScales] = useState([]); // Store animation scales for symbols
  const [shakeAnimations, setShakeAnimations] = useState([]); // Store shake animations for incorrect guesses
  const [isWrong, setIsWrong] = useState(false); // Track if the user made a mistake

  const NUM_ROWS = 6;
  const NUM_COLUMNS = 4;

  // Load data when the game is in 'waiting' state
  useEffect(() => {
    const loadData = async () => {
      if (gameState === 'waiting') {
        let history;
        if (user) {
          history = await getServerData(user.username, "Visual Memory");
        } else {
          history = await getLocalData("Visual Memory");
        }

        if (history) {
          setBestScore(history["Best Score"]);
          setScoreHist(history["Score History"]);
        }
      }
    };

    loadData();

    // Transition from 'displaying' to 'input' after showing the symbols
    if (gameState === 'displaying') {
      setTimeout(() => {
        setRevealedSymbols(Array(currentLength).fill(false)); // Hide all symbols
        setGameState('input');
      }, 5000); 
    }

    // Update the score history when the game finishes
    if (gameState === 'finished') {
      updateScoreHistory();
    }
  }, [gameState]);

  // Start the game by generating a new set of symbols and positions
  const startGame = () => {
    const newSymbols = generateSymbols(currentLength);
    const newPositions = generateRandomPositions(NUM_ROWS, NUM_COLUMNS, currentLength);
    setSymbols(newSymbols);
    setShuffledPositions(newPositions);
    setIsWrong(false);
    setRevealedSymbols(Array(currentLength).fill(true));
    setCurrentScore(0);
    setCurrentSymbolIndex(0);
    setGameState('displaying');
    setScales(Array(newSymbols.length).fill().map(() => new Animated.Value(1)));
    setShakeAnimations(Array(currentLength).fill().map(() => new Animated.Value(0)));
  };

  // Generate random colors for the symbols
  const distinctColors = [
    '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080', '#008000', '#808000'
  ];
  const generateSymbols = (length) => {
    const shuffledColors = distinctColors.sort(() => 0.5 - Math.random()); // Shuffle the colors
    return shuffledColors.slice(0, length); // Pick the first 'length' colors
  };

  // Handle when the player presses a cell on the grid
  const handleCellPress = (gridIndex) => {
    const symbolIndex = shuffledPositions.indexOf(gridIndex);
    if (symbolIndex === currentSymbolIndex && symbolIndex !== -1) {
      setIsWrong(false); // Correct guess
      scaleSymbol(symbolIndex); // Animate the symbol
      const updatedRevealedSymbols = [...revealedSymbols];
      updatedRevealedSymbols[symbolIndex] = true;
      setRevealedSymbols(updatedRevealedSymbols);
      setCurrentSymbolIndex(currentSymbolIndex + 1);

      // If all symbols are correctly found, start the next round
      if (currentSymbolIndex + 1 === symbols.length) {
        const newLength = currentLength + 1;
        setCurrentScore(newLength - 1);
        if (newLength - 1 > bestScore) {
          setBestScore(newLength - 1);
        }
        setGameState('between-rounds');
        setTimeout(() => {
          startNextRound(newLength);
        }, 3000); 
      }
    } else {
      if (symbolIndex !== -1) {
        shakeSymbol(symbolIndex); // Shake animation for incorrect guess
        setIsWrong(true);
      }
      setTimeout(() => {
        setGameState('finished'); // End the game after a delay
      }, 3000); 
    }
  };

  // Animate the scaling of a symbol when clicked correctly
  const scaleSymbol = (index) => {
    Animated.sequence([
      Animated.timing(scales[index], {
        toValue: 1.2, // Scale up
        duration: 150,
        useNativeDriver: false,
      }),
      Animated.timing(scales[index], {
        toValue: 1, // Return to normal size
        duration: 150,
        useNativeDriver: false,
      }),
    ]).start();
  };

  // Shake the symbol when clicked incorrectly
  const shakeSymbol = (index) => {
    Animated.sequence([
      Animated.timing(shakeAnimations[index], { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimations[index], { toValue: -10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimations[index], { toValue: 10, duration: 50, useNativeDriver: true }),
      Animated.timing(shakeAnimations[index], { toValue: 0, duration: 50, useNativeDriver: true }),
    ]).start();
  };

  // Generate random positions for the symbols on the grid
  const generateRandomPositions = (numRows, numColumns, length) => {
    const allPositions = Array.from({ length: numRows * numColumns }, (_, index) => index);
    return allPositions.sort(() => Math.random() - 0.5).slice(0, length);
  };

  // Start the next round with a longer sequence
  const startNextRound = (newLength) => {
    const newSymbols = generateSymbols(newLength);
    const newPositions = generateRandomPositions(NUM_ROWS, NUM_COLUMNS, newLength);
    setSymbols(newSymbols);
    setShuffledPositions(newPositions);
    setRevealedSymbols(Array(newLength).fill(true));
    setCurrentSymbolIndex(0);
    setGameState('displaying');
    setCurrentLength(newLength);
    setScales(Array(newLength).fill().map(() => new Animated.Value(1)));
    setShakeAnimations(Array(newLength).fill().map(() => new Animated.Value(0)));
  };

  // Reset the game to the initial state
  const resetGame = () => {
    setGameState('waiting');
    setCurrentScore(0);
    setCurrentLength(3);
    setIsWrong(false);
  };

  // Update the score history and store it (locally or on server)
  const updateScoreHistory = () => {
    const updatedHistory = [...scoreHist, currentScore].slice(-10);
    setScoreHist(updatedHistory);
    if (user) {
      storeServerData(user.username, "Visual Memory", {
        "Best Score": bestScore,
        "Score History": updatedHistory,
      });
    } else {
      storeLocalData("Visual Memory", {
        "Best Score": bestScore,
        "Score History": updatedHistory,
      });
    }
  };

  // Render the grid with symbols and manage touch events
  const renderGrid = () => {
    const gridCells = [];
    for (let row = 0; row < NUM_ROWS; row++) {
      for (let col = 0; col < NUM_COLUMNS; col++) {
        const index = row * NUM_COLUMNS + col;
        const symbolIndex = shuffledPositions.indexOf(index);
        const isRevealed = symbolIndex !== -1 && revealedSymbols[symbolIndex];

        gridCells.push(
          <TouchableOpacity
            key={index}
            testID={`symbol-cell-${index}`} // Assign unique testID for testing
            onPress={symbolIndex !== -1 && gameState === 'input' ? () => handleCellPress(index) : null}
            style={{
              width: `${90 / NUM_COLUMNS}%`,
              height: `${90 / NUM_ROWS}%`,
              opacity: symbolIndex !== -1 ? 1 : 0.5, // Dim non-pressable cells
            }}
            disabled={symbolIndex === -1 || gameState !== 'input' || isWrong} // Disable invalid symbols or input phase
          >
            <Animated.View
              style={[
                styles.gridCell,
                {
                  flex: 1,
                  transform: [
                    { scale: scales[symbolIndex] || 1 },
                    { translateX: shakeAnimations[symbolIndex] || 0 },
                  ],
                  backgroundColor: isRevealed && symbols[symbolIndex]
                    ? symbols[symbolIndex]
                    : symbolIndex !== -1
                    ? '#D3D3D3' // Default gray for hidden symbols
                    : 'transparent',
                  borderWidth: symbolIndex !== -1 ? 3 : 0,
                }
              ]}
            />
          </TouchableOpacity>
        );
      }
    }
    return gridCells;
  };

  return (
    <View style={containerStyles.container}>
      {/* Waiting state: show intro and start button */}
      {gameState === 'waiting' && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>
            <Text style={textStyles.subTitle}>
              Welcome to the Visual Memory game! Challenge yourself by memorizing the positions of symbols on the grid and finding them when they are hidden.
            </Text>
            <TouchableOpacity onPress={startGame} style={buttonStyles.regular}>
              <Text style={buttonStyles.text}>Start</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Displaying state: show the symbols */}
      {gameState === 'displaying' && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>
            <View style={[styles.gridContainer, { aspectRatio: NUM_COLUMNS / NUM_ROWS }]}>
              {renderGrid()}
            </View>
            <View style={styles.currentSymbolContainer}>
              <Text style={styles.prompt}>Memorise the colours!</Text>
            </View>
          </View>
        </View>
      )}
      
      {/* Input state: let the player find symbols */}
      {(gameState === 'input' || gameState === 'between-rounds') && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>
            <View style={[styles.gridContainer, { aspectRatio: NUM_COLUMNS / NUM_ROWS }]}>
              {renderGrid()}
            </View>
            <View style={styles.currentSymbolContainer}>
              <Text style={[styles.prompt, { color: isWrong ? 'darkred' : 'black' }]}>
                {isWrong ? "Sorry, wrong symbol!" : gameState === "between-rounds" ? "Well done, get ready for the next round!" : "Find this symbol:"}
              </Text>
              {(!isWrong && gameState === "input") && (
                <View style={[styles.symbolDisplay, { backgroundColor: symbols[currentSymbolIndex] }]} />
              )}
            </View>
          </View>
        </View>
      )}

      {/* Finished state: show game over and option to play again */}
      {gameState === 'finished' && (
        <View style={gameStyles.results}>
          <Text style={gameStyles.resultText}>Game Over!</Text>
          <Text style={gameStyles.resultText}>Score: {currentScore} symbols</Text>
          <TouchableOpacity onPress={resetGame} style={buttonStyles.regular}>
            <Text style={buttonStyles.text}>Play Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  gridContainer: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    flexWrap: 'wrap',
    width: '90%',
    rowGap: 10,
    columnGap: 7,
  },
  gridCell: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20, // Rounded corners for the grid cells
    margin: 2, // Small margin between cells
  },
  currentSymbolContainer: {
    flexDirection: 'row',
    marginTop: 20,
    alignItems: 'center',
    height: '10%',
  },
  symbolDisplay: {
    width: 50,
    height: 50,
    borderRadius: 15,
    borderWidth: 2,
  },
  prompt: {
    fontFamily: 'title',
    paddingRight: 10,
    fontSize: 20,
  },
});
