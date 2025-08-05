
import React, { useState, useEffect, useRef, useContext } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { getData as getServerData, storeData as storeServerData }from './utilities/StoreScoresNetwork';
import { getLocalData, storeLocalData } from './utilities/StoreScores';
import { AuthContext } from '../AuthContext';
import { gameStyles } from './GameStyles'; 
import { textStyles, buttonStyles, containerStyles } from '../AppStyles';

export function NumericalMemory() {
  const { user } = useContext(AuthContext); // Get the login status from context
  const [gameState, setGameState] = useState('waiting'); // 'waiting', 'displaying', 'input', 'finished'
  const [sequence, setSequence] = useState([]); // The random number sequence
  const [displayedSequence, setDisplayedSequence] = useState([]); // The sequence that is shown one by one
  const [userInput, setUserInput] = useState(''); // User's input for the number sequence
  const [displayIndex, setDisplayIndex] = useState(0); // Index of the currently displayed number
  const [bestScore, setBestScore] = useState(0); // Store the best score
  const [currentScore, setCurrentScore] = useState(0); // Store the current score
  const [scoreHist, setScoreHist] = useState([]);
  const [currentLength, setCurrentLength] = useState(3); // Start with 3 digits
  const timeoutRef = useRef(null);
  const [success, setSuccess] = useState(false);
  const [isWrong, setIsWrong] = useState(false);

  const DISPLAY_TIME = 1000; // Time in milliseconds for each number to be displayed
  const DELAY_AFTER_LAST_NUMBER = 2000; // Time delay after the last number is shown before switching to input

  useEffect(() => {
    const loadData = async () => {
      if (gameState === 'waiting') {
        let history;
        if (user) {
          // Use server data if logged in
          history = await getServerData(user.username, "Numerical Memory");
        } else {
          // Use local data if not logged in
          history = await getLocalData("Numerical Memory");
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

    if (gameState === 'displaying' && displayIndex < sequence.length) {
      startDisplayingSequence();
    } else if (gameState === 'displaying' && displayIndex === sequence.length) {
      setTimeout(() => {
        setGameState('input'); // Switch to input phase after the delay
      }, 2000);
    }

    if (gameState === 'finished') {
      const updatedHistory = handleScoreHist(scoreHist.concat([currentScore]));
      setScoreHist(updatedHistory);

      if (user) {
        // Store data on the server if logged in
        storeServerData(user.username, "Numerical Memory", {
          "Best Score": bestScore,
          "Score History": updatedHistory,
        });
      } else {
        // Store data locally if not logged in
        storeLocalData("Numerical Memory", {
          "Best Score": bestScore,
          "Score History": updatedHistory,
        });
      }
    }
  }, [gameState, displayIndex, user]);

  const startGame = () => {
    const newSequence = generateRandomSequence(currentLength); // Generate the initial sequence
    setSequence(newSequence);
    setDisplayedSequence([]);
    setCurrentScore(0); // Reset current score
    setGameState('displaying');
    setDisplayIndex(0);
    setUserInput('');
  };

  const generateRandomSequence = (length) => {
    return Array.from({ length }, () => Math.floor(Math.random() * 10)); // Generate a sequence of random digits
  };

  const startDisplayingSequence = () => {
    timeoutRef.current = setTimeout(() => {
      setDisplayedSequence((prevDisplayed) => [...prevDisplayed, sequence[displayIndex]]);
      setDisplayIndex((prevIndex) => prevIndex + 1); // Move to the next number in the sequence
    }, DISPLAY_TIME);
  };

  const handleInputChange = (text) => {
    setUserInput(text);
  };

  const handleScoreHist = (scoreHistory) => {
    if(scoreHistory.length > 10){
        scoreHistory = scoreHistory.slice(-10)
    }
    return scoreHistory;
  }

  const checkUserInput = () => {
    const userSequence = userInput.split('').map(Number); // Convert input to an array of numbers
    if (userSequence.join('') === sequence.join('')) {
      setSuccess(true)
      const newLength = currentLength + 1; // Increase the sequence length for the next round
      setCurrentScore(newLength - 1); // Update the current score
      if (newLength - 1 > bestScore) {
        setBestScore(newLength - 1); // Update best score if the current score is higher
      }
      setCurrentLength(newLength); // Set the new sequence length
      setTimeout(() => {
        setSuccess(false);
        startNextRound(newLength);
      }, 3000); 
    } else {
      setIsWrong(true)
      setTimeout(() => {
        setIsWrong(false)
        setGameState('finished');
      }, 3000); 
    }
  };

  const startNextRound = (newLength) => {
    const newSequence = generateRandomSequence(newLength); // Generate a new, longer sequence
    setSequence(newSequence);
    setDisplayedSequence([]);
    setDisplayIndex(0);
    setGameState('displaying');
    setUserInput('');
  };

  const resetGame = () => {
    setGameState('waiting');
    setCurrentScore(0);
    setCurrentLength(3); // Reset sequence length to 3 digits
    setUserInput('');
  };

  return (
    <View style={containerStyles.container}>
      {gameState === 'waiting' && (
        <View>
        <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
        </View>
        <View style={gameStyles.gameArea}>
            <Text style={textStyles.subTitle}>Welcome to the Numerical Memory game! Test your memory by recalling and entering the number sequence after it's shown</Text>
            <TouchableOpacity onPress={startGame} style={buttonStyles.regular}>
            <Text style={buttonStyles.text}>Start</Text>
            </TouchableOpacity>
        </View>
        <View style={styles.bottomSymbolContainer}></View>
    </View>
      )}

      {gameState === 'displaying' && (
        <View>
          <View style={gameStyles.scoresContainer}>
            <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
            <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
          </View>
          <View style={gameStyles.gameArea}>  
            <View style={styles.sequenceContainer}>
              {displayedSequence.map((num, index) => (
                <Text key={index} style={styles.numberDisplay}>{num}</Text>
              ))}
            </View>
          </View>
        </View>
      )}

      {gameState === 'input' && (
        <View>
        <View style={gameStyles.scoresContainer}>
          <Text style={[gameStyles.score]}>Score: {currentScore}</Text>
          <Text style={[gameStyles.score]}>Best: {bestScore}</Text>
        </View>
        <View style={gameStyles.gameArea}>
          {isWrong && (
            <Text style={[textStyles.subTitle, {color: 'darkred'}]}>
              Sorry, wrong number!
            </Text>
          )}
          <Text style={textStyles.subTitle}>
            {success ? "Correct! Get ready for next round" : 
            !isWrong ? "Enter the sequence:":null}
          </Text>
          {(!success && !isWrong) && (
            <View>
              <TextInput
                style={styles.input}
                value={userInput}
                onChangeText={handleInputChange}
                keyboardType="numeric"
                maxLength={currentLength} // Adjust maxLength to the current sequence length
              />
              <TouchableOpacity onPress={checkUserInput} style={buttonStyles.regular}>
                <Text style={buttonStyles.text}>Check</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      
      )}

      {gameState === 'finished' && (
        <View style={gameStyles.results}>
        <Text style={gameStyles.resultText}>Game Over!</Text>
        <Text style={gameStyles.resultText}>Score: {currentScore} digits</Text>
        <TouchableOpacity onPress={resetGame} style={buttonStyles.regular}>
          <Text style={buttonStyles.text}>Play Again</Text>
        </TouchableOpacity>
      </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sequenceContainer: {
    flexDirection: 'row', // Display numbers in a row next to each other
  },
  numberDisplay: {
    fontSize: 48,
    fontFamily:'title',
    marginHorizontal: 5, // Add space between numbers
  },
  input: {
    height: 60,
    width: 150,
    borderRadius: 20,
    borderWidth: 5,
    marginVertical: 10,
    paddingHorizontal: 10,
    fontSize: 24,
    fontFamily: 'title',
    textAlign: 'center',
    backgroundColor:'rgba(255, 128, 0, 0.5)',
  },
  checkButton: {
    marginTop: 10,
    backgroundColor: '#28a745',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 5,
  },
  checkButtonText: {
    color: '#fff',
    fontSize: 18,
  },
});
