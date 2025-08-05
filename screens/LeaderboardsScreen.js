import React, { useContext, useState, useEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { AuthContext } from '../AuthContext';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { textStyles, buttonStyles, containerStyles } from '../AppStyles';

const serverUrl = 'http://localhost:3000';

export function LeaderboardsScreen({ navigation }) {
  const { user } = useContext(AuthContext);
  const [gameMode, setGameMode] = useState('Numerical Memory');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();

  const gameModes = [
    { mode: 'Reaction Time', icon: <Ionicons name="timer-outline" size={24} color="black" />, color: '#4CAF50' },
    { mode: 'Numerical Memory', icon: <Octicons name="number" size={24} color="black" />, color: '#2196F3' },
    { mode: 'Visual Memory', icon: <Ionicons name="grid-outline" size={24} color="black" />, color: '#9C27B0' },
    { mode: 'Maze Solver', icon: <MaterialIcons name="route" size={24} color="black" />, color: '#F44336' },
  ];

  // Fetch leaderboard data when gameMode or user changes
  useEffect(() => {
    if (user) {
      fetchLeaderboardData(gameMode);
    }
  }, [gameMode, user, isFocused]);

  const fetchLeaderboardData = async (selectedGameMode) => {
    try {
      const response = await axios.get(`${serverUrl}/leaderboard/${selectedGameMode}`);
      setLeaderboard(response.data || []);
    } catch (error) {
      console.error('Failed to fetch leaderboard data:', error);
    }
  };

  if (!user) {
    return (
      <View style={{ backgroundColor: 'orange', justifyContent: 'center', alignItems: 'center', flex: 1 }}>
        <View style={[containerStyles.contentArea, { height: '90%' }]}>
          <Text style={[textStyles.paragraph, { fontSize: 30, textAlign: 'center', paddingBottom: 20 }]}>
            Please log in to view leaderboards
          </Text>
          <TouchableOpacity style={buttonStyles.regular} onPress={() => navigation.navigate('LoginStack')}>
            <Text style={buttonStyles.text}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[containerStyles.container, { paddingTop: 0, paddingBottom: 30 }]}>
      <View style={styles.titleView}>
        <Text style={styles.header}>Best of the Best</Text>
      </View>

      <View style={[containerStyles.contentArea, { width: '90%', height: '90%' }]}>
        <View style={styles.segmentedControl}>
          {gameModes.map((modeItem) => (
            <TouchableOpacity
              key={modeItem.mode}
              onPress={() => setGameMode(modeItem.mode)}
              style={[
                styles.segmentButton,
                { backgroundColor: modeItem.color },
                gameMode === modeItem.mode && { opacity: 1 },
              ]}
            >
              {modeItem.icon}
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.gameModeTitle}>{gameMode}</Text>

        {loading ? (
          <Text>Loading leaderboard...</Text>
        ) : (
          <ScrollView style={styles.leaderboard} showsVerticalScrollIndicator={false}>
            {leaderboard.length > 0 ? (
              leaderboard.map((entry, index) => (
                <View
                  key={index}
                  style={[
                    styles.leaderboardEntry,
                    { backgroundColor: index % 2 === 0 ? gameModes.find(m => m.mode === gameMode).color : 'white' },
                  ]}
                >
                  <Text style={styles.rank}>{index + 1}.</Text>
                  <Text style={styles.username}>{entry.username}</Text>
                  <Text style={styles.score}>
                    {entry.bestScore} {gameMode === 'Maze Solver' ? 's' : 'pts'}
                  </Text>
                </View>
              ))
            ) : (
              <Text>No leaderboard data available for {gameMode}</Text>
            )}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'orange',
  },
  header: {
    fontSize: 30,
    fontFamily: 'title',
    marginBottom: 20,
    textAlignVertical: 'center',
  },
  titleView: {
    width: '100%',
    backgroundColor: 'white',
    borderWidth: 7,
    borderRadius: 20,
    marginTop: 80,
    marginBottom: 20,
    paddingHorizontal: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  segmentedControl: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
    backgroundColor: 'transparent',
    borderRadius: 10,
    padding: 5,
  },
  segmentButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 5,
    backgroundColor: '#eee',
    opacity: 0.5,
  },
  gameModeTitle: {
    fontSize: 24,
    fontFamily: 'title',
    textAlign: 'center',
    marginVertical: 10,
  },
  leaderboard: {
    width: '100%',
    marginBottom: 20,
  },
  leaderboardEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
    borderRadius: 10,
    marginVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  rank: {
    fontSize: 16,
    fontFamily: 'title',
  },
  username: {
    fontSize: 18,
    fontFamily: 'title',
  },
  score: {
    fontSize: 16,
    fontFamily: 'regular',
  },
});
