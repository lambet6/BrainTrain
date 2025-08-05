import React, { useState, useEffect, useRef, useContext } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { getData as getServerData, storeData as storeServerData } from './utilities/StoreScoresNetwork';
import { getLocalData, storeLocalData } from './utilities/StoreScores';
import { AuthContext } from '../AuthContext';
import { gameStyles } from './GameStyles';
import { buttonStyles, containerStyles, textStyles } from '../AppStyles';

export function ReactionTime() {
  const { user } = useContext(AuthContext); // Get the user data from context
  const [gameState, setGameState] = useState('waiting'); // Game states: waiting, playing, finished
  const [score, setScore] = useState(0); // Tracks the current score
  const [bestScore, setBestScore] = useState(0); // Tracks the best score
  const [scoreHist, setScoreHist] = useState([]); // Holds the score history
  const [circleIndex, setCircleIndex] = useState(0); // Index to track the number of circles shown
  const [circleVisible, setCircleVisible] = useState(false); // Determines whether the circle is visible
  const [position, setPosition] = useState({ top: `0%`, left: `0%` }); // Position of the circle
  const timeoutRef = useRef(null); // Reference to manage timeouts
  const [circleDuration, setCircleDuration] = useState(1500); // Initial duration for circle visibility (1.5s)

  const MAX_CIRCLES = 5; // Total number of circles to show
  const MIN_DURATION = 1000; // Minimum time circle stays on screen
  const DECREASE_STEP = 50; // How much to decrease circle duration after 3 circles

  const scaleValue = useRef(new Animated.Value(1)).current; // Scaling animation value

  // Load existing game data (either local or server) when in 'waiting' state
  useEffect(() => {
    const loadData = async () => {
      if (gameState === 'waiting') {
        let history;
        if (user) {
          history = await getServerData(user.username, "Reaction Time");
        } else {
          history = await getLocalData("Reaction Time");
        }
        if (history) {
          setBestScore(history["Best Score"]);
          setScoreHist(history["Score History"]);
        } else {
          console.log('No data found');
        }
      }
    };
    loadData();
  }, [gameState, user]);

  // Start the game by resetting relevant values and showing the first circle after 1.5 seconds
  const startGame = () => {
    setScore(0);
    setCircleIndex(0);
    setCircleDuration(1500); // Reset circle duration
    setGameState('playing');
  
    setTimeout(() => {
      showNextCircle();
    }, 1500);
  };

  // Function to show the next circle and update game state
  const showNextCircle = () => {
    if (circleIndex >= MAX_CIRCLES) {
      setGameState('finished');
      updateScoreHistory();
      return;
    }

    setCircleIndex(prevCircleIndex => {
      const newIndex = prevCircleIndex + 1;

      // Set random position for the circle
      const top = `${10 + Math.random() * (80 - 10)}%`;
      const left = `${10 + Math.random() * (80 - 10)}%`;
      setPosition({ top, left });

      // Reset the circle's scale animation
      scaleValue.setValue(1);

      // Delay the circle appearance
      setTimeout(() => {
        setCircleVisible(true);
      }, 200);

      // Manage timing and adjust the circle's duration if necessary
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setCircleVisible(false);

        if (newIndex % 3 === 0 && circleDuration > MIN_DURATION) {
          setCircleDuration(prev => Math.max(MIN_DURATION, prev - DECREASE_STEP));
        }

        if (newIndex < MAX_CIRCLES) {
          setTimeout(showNextCircle, 1000);
        } else {
          setGameState('finished');
          updateScoreHistory();
        }
      }, circleDuration);

      return newIndex;
    });
  };

  // Handle the event when the circle is clicked
  const handleCircleClick = () => {
    setScore((prevScore) => prevScore + 1); // Increase score on click

    // Animate the circle pop effect (scale up then disappear)
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 1.5, // Scale up
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleValue, {
        toValue: 0, // Scale down to disappear
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setCircleVisible(false); // Hide the circle after animation
      scaleValue.setValue(1); // Reset scale for the next circle
      clearTimeout(timeoutRef.current);
      setTimeout(showNextCircle, 1000); // Show next circle after delay
    });
  };

  // Update the score history and store it (either on server or locally)
  const updateScoreHistory = () => {
    const updatedHistory = handleScoreHist(scoreHist.concat([score]));
    setScoreHist(updatedHistory);
    if (score > bestScore) {
      setBestScore(score);
    }
    if (user) {
      storeServerData(user.username, "Reaction Time", {
        "Best Score": bestScore,
        "Score History": updatedHistory,
      });
    } else {
      storeLocalData("Reaction Time", {
        "Best Score": bestScore,
        "Score History": updatedHistory,
      });
    }
  };

  // Ensure score history keeps the last 10 entries
  const handleScoreHist = (scoreHistory) => {
    if (scoreHistory.length > 10) {
      scoreHistory = scoreHistory.slice(-10); // Keep only last 10 scores
    }
    return scoreHistory;
  };

  // Reset the game back to waiting state
  const resetGame = () => {
    setScore(0);
    setCircleIndex(0);
    setGameState('waiting');
    clearTimeout(timeoutRef.current);
  };

  return (
    <View style={containerStyles.container}>
      {/* Waiting state: show intro text and start button */}
      {gameState === 'waiting' && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {score}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>
            <Text style={textStyles.subTitle}>
              Welcome to the Reaction Time game! Test your reflexes by tapping the circles as quickly as possible before they disappear
            </Text>
            <TouchableOpacity onPress={startGame} style={buttonStyles.regular}>
              <Text style={buttonStyles.text}>Start</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Playing state: show score and circles */}
      {gameState === 'playing' && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {score}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>
            {circleVisible && (
              <Animated.View
                testID="reaction-circle"
                style={[styles.circle, { top: position.top, left: position.left, transform: [{ scale: scaleValue }] }]}
              >
                <TouchableOpacity onPressIn={handleCircleClick} style={styles.circleTouchable} />
              </Animated.View>
            )}
          </View>
        </View>
      )}

      {/* Finished state: show final score and option to restart */}
      {gameState === 'finished' && (
        <View style={gameStyles.results}>
          <Text style={gameStyles.resultText}>Game Over!</Text>
          <Text style={gameStyles.resultText}>Score: {score} / {MAX_CIRCLES}</Text>
          <TouchableOpacity onPress={resetGame} style={buttonStyles.regular}>
            <Text style={buttonStyles.text}>Play Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 75,
    height: 75,
    backgroundColor: 'red',
    borderRadius: 50,
    borderWidth: 3,
    position: 'absolute',
  },
  circleTouchable: {
    width: '100%',
    height: '100%',
  },
});
