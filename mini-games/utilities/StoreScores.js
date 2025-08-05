import AsyncStorage from '@react-native-async-storage/async-storage';

// Store game data locally for a specific game
export async function storeLocalData(game, value) {
    try {
        const jsonValue = JSON.stringify(value);
        await AsyncStorage.setItem(`${game}`, jsonValue); // Save the game data in AsyncStorage
    } catch (e) {
        console.error('Failed to save scores:', e); // Handle any errors that occur during storage
    }
}

// Retrieve game data locally for a specific game
export async function getLocalData(game) {
    try {
        const jsonValue = await AsyncStorage.getItem(`${game}`); // Fetch the game data from AsyncStorage
        return jsonValue != null ? JSON.parse(jsonValue) : null; // Parse and return the data, or null if not found
    } catch (e) {
        console.error('Failed to read scores:', e); // Handle any errors that occur during retrieval
    }
}

// Retrieve all local game data for all games
export async function getAllLocalGameData() {
    const keys = ["Reaction Time", "Numerical Memory", "Visual Memory", "Maze Solver"]; // List of all game keys
    const allData = {};

    for (let key of keys) {
        try {
            const data = await getLocalData(key); // Fetch data for each game
            if (data) {
                allData[key] = data; // If data exists, store it in the `allData` object
            } else {
                allData[key] = { "Best Score": 0, "Score History": [] }; // Default structure for games with no data
            }
        } catch (e) {
            console.error(`Failed to get data for key: ${key}`, e); // Handle any errors during the loop
        }
    }

    return allData; // Return the accumulated game data
}
