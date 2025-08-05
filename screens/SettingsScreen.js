import React, { useContext, useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { AuthContext } from '../AuthContext'; // Import AuthContext
import axios from 'axios';
import { containerStyles, buttonStyles, textStyles } from '../AppStyles';

const serverUrl = 'http://localhost:3000'; // Replace with your server's actual URL

export function SettingsScreen({ navigation }) {
  const { user, logout } = useContext(AuthContext); // Use logout instead of setUser
  const [username, setUsername] = useState(user ? user.username : ''); // Pre-fill with the current username
  const [currentPassword, setCurrentPassword] = useState(''); // Current password
  const [newPassword, setNewPassword] = useState(''); // New password

  const handleSignOut = () => {
    logout(); // Use the logout function from AuthContext
    alert('You have been logged out');
  };
  
  // Function to update the username
  const handleUpdateUsername = async () => {
    try {
      const response = await axios.post(`${serverUrl}/update-username`, {
        currentUsername: user.username,
        newUsername: username,
      });
      Alert.alert('Success', 'Username updated successfully');
    } catch (error) {
      Alert.alert('Error', 'Failed to update username');
      console.error('Failed to update username:', error);
    }
  };

  // Function to update the password
  const handleUpdatePassword = async () => {
    try {
      const response = await axios.post(`${serverUrl}/update-password`, {
        username: user.username,
        currentPassword: currentPassword,
        newPassword: newPassword,
      });
      Alert.alert('Success', 'Password updated successfully');
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      Alert.alert('Error', 'Failed to update password');
      console.error('Failed to update password:', error);
    }
  };

  if (!user) {
    return (
      <View style={containerStyles.container}>
        <View style={[containerStyles.contentArea, styles.messageArea]}>
          <Text style={[textStyles.paragraph, {fontSize:30, textAlign:'center', paddingBottom:20}]}>Please log in to view your user settings</Text>
          <TouchableOpacity
            onPress={() => navigation.navigate('LoginStack')} // Navigate to the login screen
            style={buttonStyles.regular}
          >
            <Text style={buttonStyles.text}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[containerStyles.container, {paddingTop:0}]}>
      <View style={containerStyles.contentArea}>
        <Text style={[textStyles.title, {paddingBottom:0}]}>Your Details</Text>
        {/* Username Update */}
        <Text style={[textStyles.subTitle, styles.formSections]}>Change your username</Text>
        <TextInput
          style={styles.input}
          value={username}
          onChangeText={setUsername}
          placeholder="New Username"
        />
        <TouchableOpacity
            onPress={handleUpdateUsername} // Navigate to the login screen
            style={buttonStyles.regular}
        >
          <Text style={buttonStyles.text}>Update</Text>
        </TouchableOpacity>

        {/* Password Update */}
        <Text style={[textStyles.subTitle, styles.formSections]}>Change your password</Text>
        <TextInput
          style={styles.input}
          secureTextEntry
          value={currentPassword}
          onChangeText={setCurrentPassword}
          placeholder="Current Password"
        />
        <TextInput
          style={styles.input}
          secureTextEntry
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="New Password"
        />
        <TouchableOpacity
            onPress={handleUpdatePassword} // Navigate to the login screen
            style={buttonStyles.regular}
        >
          <Text style={buttonStyles.text}>Update</Text>
        </TouchableOpacity>

        {/* Sign out */}
        <View style={{ alignItems: 'center' }}>
          <Text style={[textStyles.subTitle, styles.formSections]}>Logged in as {user.username}, want to sign out?</Text>
          <TouchableOpacity
            onPress={handleSignOut} // Use the logout function to sign out
            style={buttonStyles.regular}
          >
            <Text style={buttonStyles.text}>Sign out</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 40,
    borderColor: 'gray',
    borderWidth: 1,
    padding: 10,
    width: '100%',
    marginBottom: 20,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 20,
    marginBottom: 10,
  },
  messageArea: {
    width:'80%', 
    height: '50%',
  },
  input: {
    height: 60,
    width: '80%',
    borderRadius: 20,
    borderWidth: 5,
    margin: 10,
    paddingHorizontal: 10,
    fontSize: 24,
    fontFamily: 'title',
    textAlign: 'center',
    backgroundColor:'white',
  },
  formSections: {
    paddingTop:30,
    paddingBottom:5
  }
});
