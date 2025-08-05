import { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Create the authentication context
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // State to hold the authenticated user data
  const [user, setUser] = useState(null);

  // Effect to load user data from AsyncStorage when the app starts
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem('user'); // Retrieve user data from storage
      if (storedUser) {
        setUser(JSON.parse(storedUser)); // Set the user state if data exists
      }
    };

    loadUser(); // Call the function to load the user data on app load
  }, []);

  // Function to handle user login
  const login = async (userData) => {
    setUser(userData); // Set user state with new user data
    await AsyncStorage.setItem('user', JSON.stringify(userData)); // Store user data in AsyncStorage
  };

  // Function to handle user logout
  const logout = async () => {
    setUser(null); // Clear user state
    await AsyncStorage.removeItem('user'); // Remove user data from AsyncStorage
  };

  // Provide user data, login, and logout functions to the context consumers
  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children} 
    </AuthContext.Provider>
  );
};
