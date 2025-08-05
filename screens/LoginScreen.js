import React, { useContext, useState } from 'react';
import { View, Text, TextInput, Button, TouchableOpacity, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { AuthContext } from '../AuthContext';
import axios from 'axios';
import { buttonStyles, containerStyles } from '../AppStyles';

const serverUrl = 'http://localhost:3000';

export function LoginScreen({ navigation }) {
  const { user, login, logout } = useContext(AuthContext);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Handle the login process
  const handleLogin = async () => {
    try {
      await axios.post(`${serverUrl}/login`, { username, password });
      login({ username });
      navigation.goBack();
    } catch (error) {
      alert('Invalid credentials');
    }
  };

  // Handle user sign out
  const handleSignOut = () => {
    logout();
    alert('You have been logged out');
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={containerStyles.container}>
        {user ? (
          <View style={{ alignItems: 'center' }}>
            <Text>You are already logged in as {user.username}</Text>
            <Button title="Sign Out" onPress={handleSignOut} />
          </View>
        ) : (
          <View style={[containerStyles.contentArea, { width: '80%', height: '60%' }]}>
            <Text style={{ fontFamily: 'title', fontSize: 30, paddingBottom: 20 }}>Login</Text>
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
            <TouchableOpacity onPress={handleLogin} style={buttonStyles.regular}>
              <Text style={buttonStyles.text}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{ paddingTop: 20 }}>
              <Text style={buttonStyles.text}>Not registered?</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  input: {
    height: 60,
    width: '70%',
    borderRadius: 20,
    borderWidth: 5,
    marginVertical: 10,
    paddingHorizontal: 10,
    fontSize: 24,
    fontFamily: 'title',
    textAlign: 'center',
    backgroundColor: 'white',
  },
});
