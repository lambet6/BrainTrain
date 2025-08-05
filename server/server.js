const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const app = express();
const port = 3000;


// Enable CORS and body parsing
app.use(cors());
app.use(bodyParser.json());

// In-memory storage for now (replace this with a database like MongoDB for production)
let gameData = {};  // Stores game scores per user
let users = {};  // Stores user information

users = {
  "user": { password: "pass" },
  
};

gameData = {
  "user": {
    "Reaction Time": { "Best Score": 9, "Score History": [1, 0, 6, 7, 1] },
    "Numerical Memory": { "Best Score": 3, "Score History": [6, 3, 6, 6, 8] },
    "Visual Memory": { "Best Score": 7, "Score History": [5, 2, 2, 3, 3] },
    "Maze Solver": { "Best Score": 18, "Score History": [7, 25, 14, 21, 6] }
  },
  "jane_doe": {
    "Reaction Time": { "Best Score": 6, "Score History": [2, 9, 4, 8, 8] },
    "Numerical Memory": { "Best Score": 0, "Score History": [8, 3, 7, 9, 10] },
    "Visual Memory": { "Best Score": 7, "Score History": [6, 6, 3, 3, 1] },
    "Maze Solver": { "Best Score": 7, "Score History": [13, 24, 22, 12, 7] }
  },
  "alice_smith": {
    "Reaction Time": { "Best Score": 2, "Score History": [8, 8, 3, 10, 4] },
    "Numerical Memory": { "Best Score": 9, "Score History": [10, 8, 5, 5, 8] },
    "Visual Memory": { "Best Score": 4, "Score History": [6, 6, 0, 1, 1] },
    "Maze Solver": { "Best Score": 18, "Score History": [25, 20, 12, 17, 7] }
  },
  "bob_brown": {
    "Reaction Time": { "Best Score": 3, "Score History": [9, 0, 0, 8, 5] },
    "Numerical Memory": { "Best Score": 2, "Score History": [2, 10, 7, 6, 2] },
    "Visual Memory": { "Best Score": 2, "Score History": [9, 1, 7, 7, 2] },
    "Maze Solver": { "Best Score": 7, "Score History": [7, 17, 15, 15, 24] }
  },
  "dummy_user_1": {
    "Reaction Time": { "Best Score": 10, "Score History": [1, 5, 5, 10, 10] },
    "Numerical Memory": { "Best Score": 1, "Score History": [6, 1, 0, 9, 10] },
    "Visual Memory": { "Best Score": 9, "Score History": [5, 7, 2, 2, 8] },
    "Maze Solver": { "Best Score": 25, "Score History": [18, 7, 24, 10, 24] }
  },
  "dummy_user_2": {
    "Reaction Time": { "Best Score": 2, "Score History": [1, 9, 6, 8, 7] },
    "Numerical Memory": { "Best Score": 0, "Score History": [6, 7, 7, 2, 1] },
    "Visual Memory": { "Best Score": 2, "Score History": [9, 9, 3, 2, 0] },
    "Maze Solver": { "Best Score": 25, "Score History": [23, 8, 17, 9, 14] }
  },
  "dummy_user_3": {
    "Reaction Time": { "Best Score": 4, "Score History": [4, 0, 2, 6, 0] },
    "Numerical Memory": { "Best Score": 10, "Score History": [4, 1, 2, 2, 1] },
    "Visual Memory": { "Best Score": 3, "Score History": [8, 5, 0, 6, 3] },
    "Maze Solver": { "Best Score": 19, "Score History": [16, 8, 8, 8, 16] }
  },
  "dummy_user_4": {
    "Reaction Time": { "Best Score": 3, "Score History": [1, 7, 3, 5, 10] },
    "Numerical Memory": { "Best Score": 3, "Score History": [6, 10, 8, 1, 9] },
    "Visual Memory": { "Best Score": 8, "Score History": [0, 1, 5, 2, 1] },
    "Maze Solver": { "Best Score": 22, "Score History": [18, 11, 25, 10, 18] }
  },
  "dummy_user_5": {
    "Reaction Time": { "Best Score": 9, "Score History": [8, 0, 6, 1, 5] },
    "Numerical Memory": { "Best Score": 7, "Score History": [8, 2, 9, 1, 1] },
    "Visual Memory": { "Best Score": 7, "Score History": [2, 1, 1, 4, 0] },
    "Maze Solver": { "Best Score": 7, "Score History": [20, 7, 14, 10, 25] }
  },
  "dummy_user_6": {
    "Reaction Time": { "Best Score": 10, "Score History": [9, 6, 1, 1, 5] },
    "Numerical Memory": { "Best Score": 5, "Score History": [7, 6, 9, 3, 10] },
    "Visual Memory": { "Best Score": 1, "Score History": [10, 9, 3, 2, 1] },
    "Maze Solver": { "Best Score": 18, "Score History": [20, 20, 20, 14, 17] }
  },
  "dummy_user_7": {
    "Reaction Time": { "Best Score": 0, "Score History": [8, 0, 0, 3, 2] },
    "Numerical Memory": { "Best Score": 8, "Score History": [10, 8, 3, 3, 9] },
    "Visual Memory": { "Best Score": 8, "Score History": [10, 0, 9, 4, 2] },
    "Maze Solver": { "Best Score": 14, "Score History": [6, 10, 21, 9, 21] }
  },
  "dummy_user_8": {
    "Reaction Time": { "Best Score": 9, "Score History": [0, 9, 8, 2, 1] },
    "Numerical Memory": { "Best Score": 4, "Score History": [6, 10, 7, 2, 6] },
    "Visual Memory": { "Best Score": 4, "Score History": [3, 7, 8, 7, 2] },
    "Maze Solver": { "Best Score": 12, "Score History": [12, 13, 25, 8, 10] }
  }
}




// Endpoint to handle user registration
app.post('/register', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  if (users[username]) {
    return res.status(400).json({ message: 'User already exists' });
  }

  // Store the new user
  users[username] = { password };
  res.json({ message: 'Registration successful' });
});

// Endpoint to handle user login
app.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  const user = users[username];

  if (!user || user.password !== password) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  res.json({ message: 'Login successful', username });
});

const defaultGameData = {
  "Reaction Time": { "Best Score": 0, "Score History": [] },
  "Numerical Memory": { "Best Score": 0, "Score History": [] },
  "Visual Memory": { "Best Score": 0, "Score History": [] },
  "Maze Solver": { "Best Score": 100, "Score History": [] },
};

// Endpoint to get scores for a specific user and game
app.get('/scores/:username/:game', (req, res) => {
    const { username, game } = req.params;
  
    // If no data exists for this user, return default values
    if (!gameData[username]) {
      return res.json({ "Best Score": 0, "Score History": [] });
    }
  
    // If no specific game data exists for the user, return default values for the game
    const userGameData = gameData[username][game] || defaultGameData[game];
    
    res.json(userGameData);
  });

  // Endpoint to get all game data for a specific user
  app.get('/scores/:username', (req, res) => {
    const { username } = req.params;

    // Check if there is data for the user
    if (!gameData[username]) {
      // Return default structure if no data exists
      return res.json(defaultGameData);
    }

    // Return the user's game data, ensuring the structure matches the default
    const userGameData = gameData[username];

    // Merge default data with the user's data (in case some game keys are missing)
    const completeGameData = { ...defaultGameData, ...userGameData };

    res.json(completeGameData);
});

// Endpoint to save scores for a specific user and game
app.post('/scores/:username/:game', (req, res) => {
  const { username, game } = req.params;
  const value = req.body;

  if (!gameData[username]) {
    gameData[username] = {};
  }

  gameData[username][game] = value;  // Store the scores for the specific user and game
  res.json({ message: `Scores for ${game} saved successfully for user ${username}.` });
});

app.get('/leaderboard/:game', (req, res) => {
  const { game } = req.params;
  const leaderboard = [];

  // Iterate over all users to build the leaderboard for the game
  Object.keys(gameData).forEach((username) => {
    if (gameData[username][game]) {
      leaderboard.push({
        username: username,
        bestScore: gameData[username][game]["Best Score"],
      });
    }
  });

  // Sort leaderboard based on the game type
  if (game === "Maze Solver") {
    // Sort by bestScore in ascending order for "Maze Solver"
    leaderboard.sort((a, b) => a.bestScore - b.bestScore);
  } else {
    // Sort by bestScore in descending order for other games
    leaderboard.sort((a, b) => b.bestScore - a.bestScore);
  }

  res.json(leaderboard);
});

  // Endpoint to update username
app.post('/update-username', (req, res) => {
    const { currentUsername, newUsername } = req.body;
  
    if (!currentUsername || !newUsername) {
      return res.status(400).json({ message: 'Both current and new usernames are required' });
    }
  
    if (!users[currentUsername]) {
      return res.status(404).json({ message: 'User not found' });
    }
  
    // Check if the new username is already taken
    if (users[newUsername]) {
      return res.status(400).json({ message: 'New username is already taken' });
    }
  
    // Update the username
    users[newUsername] = users[currentUsername]; // Copy the user's data to the new username
    delete users[currentUsername]; // Delete the old username
  
    // Update game data if applicable
    if (gameData[currentUsername]) {
      gameData[newUsername] = gameData[currentUsername];
      delete gameData[currentUsername];
    }
  
    res.json({ message: 'Username updated successfully' });
  });
  
  // Endpoint to update password
  app.post('/update-password', (req, res) => {
    const { username, currentPassword, newPassword } = req.body;
  
    if (!username || !currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Username, current password, and new password are required' });
    }
  
    const user = users[username];
    if (!user || user.password !== currentPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
  
    // Update the user's password
    users[username].password = newPassword;
    res.json({ message: 'Password updated successfully' });
  });

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
