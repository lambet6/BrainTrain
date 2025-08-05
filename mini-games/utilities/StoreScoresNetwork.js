import axios from 'axios';

const serverUrl = 'http://localhost:3000'; // Server URL for storing and retrieving scores
const TIMEOUT = 5000; // Timeout duration for server requests

// Store game data on the server for a specific user and game
export async function storeData(username, game, value) {
    try {
        await axios.post(`${serverUrl}/scores/${username}/${game}`, value, { timeout: TIMEOUT }); // Post game data to the server
    } catch (e) {
        if (e.code === 'ECONNABORTED') {
            console.error('Request timed out:', e); // Handle timeout errors
        } else {
            console.error('Failed to save scores:', e); // Handle other errors
        }
    }
}

// Retrieve game data from the server for a specific user and game
export async function getData(username, game) {
    try {
        const response = await axios.get(`${serverUrl}/scores/${username}/${game}`, { timeout: TIMEOUT }); // Fetch data from the server
        return response.data; // Return the server response data
    } catch (e) {
        if (e.code === 'ECONNABORTED') {
            console.error('Request timed out:', e); // Handle timeout errors
        } else {
            console.error('Failed to read scores:', e); // Handle other errors
        }
        return null; // Return null if the request fails
    }
}

// Retrieve all game data from the server for a specific user
export async function getAllGameData(username) {
    try {
        const response = await axios.get(`${serverUrl}/scores/${username}`, { timeout: TIMEOUT }); // Fetch all game data for the user
        return response.data; // Return the server response data
    } catch (e) {
        if (e.code === 'ECONNABORTED') {
            console.error('Request timed out:', e); // Handle timeout errors
        } else {
            console.error('Failed to get all game data:', e); // Handle other errors
        }
        return {}; // Return an empty object if the request fails
    }
}
