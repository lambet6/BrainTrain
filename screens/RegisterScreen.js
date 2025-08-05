import React, { useState, useContext } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { AuthContext } from '../AuthContext';
import axios from 'axios';
import { textStyles, buttonStyles, containerStyles } from '../AppStyles';

const serverUrl = 'http://localhost:3000'; // Replace with your server's actual URL

export function RegisterScreen({ navigation }) {
  const { login } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [registered, setRegistered] = useState(false);

  // Handle the registration process
  const handleRegister = async () => {
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    try {
      await axios.post(`${serverUrl}/register`, { username, password });
      login({ username }); // Log in the user after registration
      setRegistered(true);
      setTimeout(() => {
        navigation.goBack(); // Navigate back after success
        navigation.goBack();
      }, 3000);
    } catch (error) {
      const errorMsg = error.response?.data?.message || 'Registration failed. Please try again.';
      alert(errorMsg);
    }
  };

  return (
    <View style={containerStyles.container}>
      {registered ? (
        <Text style={textStyles.title}>Success! You're Registered</Text>
      ) : (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'padding'} style={{ flex: 1 }}>
          <View style={containerStyles.contentArea}>
            <Text style={styles.title}>Register</Text>
            <TextInput
              placeholder="Username"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
            />
            <TextInput
              placeholder="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={styles.input}
            />
            <TextInput
              placeholder="Confirm Password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={styles.input}
            />
            <TouchableOpacity onPress={handleRegister} style={buttonStyles.regular}>
              <Text style={buttonStyles.text}>Register</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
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
    backgroundColor: 'white',
  },
  title: {
    fontFamily: 'title',
    fontSize: 30,
    paddingBottom: 20,
  },
});
