import React, { useState, useEffect, useContext } from 'react';
import { StyleSheet, Text, View, Dimensions, ScrollView, Animated } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { getAllGameData as getServerGameData } from '../mini-games/utilities/StoreScoresNetwork';
import { getAllLocalGameData } from '../mini-games/utilities/StoreScores';
import { useIsFocused } from '@react-navigation/native';
import { AuthContext } from '../AuthContext';

const screenWidth = Dimensions.get("window").width;

// Array of gradients for area under graph
const fillShadowGradients = [
  { from: "#4caf50", to: "#8bc34a" },
  { from: "#1e90ff", to: "#00bfff" },
  { from: "#6c3483", to: "#34495e" },
  { from: "#ff6347", to: "#ff4500" },
];

// Helper function to calculate the average score
const calculateAverage = (scores) => {
  if (!Array.isArray(scores) || scores.length === 0) return 0;
  const total = scores.reduce((sum, score) => sum + score, 0);
  return (total / scores.length).toFixed(2);
};

// Helper function to calculate max value for y-axis
const calculateMaxValue = (history) => {
  if (history.length === 0) return 1;
  return Math.ceil(Math.max(...history));
};

// Helper function to calculate min value for y-axis
const calculateMinValue = (history) => {
  if (history.length === 0) return 0;
  return Math.floor(Math.min(...history));
};

export function ProgressScreen({ scrollY }) {
  const { user } = useContext(AuthContext);
  const [allData, setAllData] = useState({});
  const isFocused = useIsFocused();

  useEffect(() => {
    const loadData = async () => {
      let data;

      const fetchWithTimeout = (promise, timeout = 5000) => {
        return Promise.race([
          promise,
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Request timed out")), timeout)
          ),
        ]);
      };

      if (user) {
        try {
          data = await fetchWithTimeout(getServerGameData(user.username), 5000);
        } catch (error) {
          console.error("Failed to get server data, falling back to local data:", error);
          data = await getAllLocalGameData();
        }
      } else {
        data = await getAllLocalGameData();
      }

      if (data && JSON.stringify(data) !== JSON.stringify(allData)) {
        setAllData(data);
      }
    };

    if (isFocused) {
      loadData();
    }
  }, [isFocused, user]);

  return (
    <ScrollView
      style={styles.scroll}
      showsVerticalScrollIndicator={false}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: false }
      )}
      scrollEventThrottle={16}
    >
      <View style={styles.progressView}>
        <Text style={styles.header}>Your Progress</Text>
      </View>
      {Object.keys(allData).length > 0 &&
        Object.keys(allData).map((key, index) => {
          const history = Array.isArray(allData[key]?.["Score History"]) ? allData[key]["Score History"] : [];
          const bestScore = allData[key]?.["Best Score"] !== undefined ? allData[key]["Best Score"] : 0;
          const averageScore = calculateAverage(history);
          const maxValue = calculateMaxValue(history);
          const minValue = calculateMinValue(history);
          const gradient = fillShadowGradients[index % fillShadowGradients.length];

          return (
            <View key={index} style={styles.container}>
              <View style={[styles.chartContainer, { backgroundColor: 'white' }]}>
                <Text style={styles.chartTitle}>{key}</Text>
                <LineChart
                  data={{
                    labels: Array.from({ length: history.length }, () => ""),
                    datasets: [
                      {
                        data: history.length > 0 ? history : [0],
                      },
                    ],
                  }}
                  width={screenWidth * 0.85}
                  height={225}
                  yAxisSuffix={key === 'Maze Solver' ? ' s' : ' pts'}
                  segments={maxValue - minValue}
                  chartConfig={{
                    backgroundColor: 'white',
                    backgroundGradientFrom: "white",
                    backgroundGradientTo: "white",
                    fillShadowGradientFrom: gradient.from,
                    fillShadowGradientTo: gradient.to,
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(0,0,0, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0,0,0, ${opacity})`,
                    propsForDots: {
                      strokeWidth: "2",
                      stroke: "#ffa726",
                    },
                    propsForBackgroundLines: {
                      strokeDasharray: "",
                    },
                    xLabelsOffset: -10,
                    hidePointsAtIndex: [],
                  }}
                  bezier
                  style={{
                    borderRadius: 10,
                  }}
                />
                <View style={styles.legendContainer}>
                  {key === 'Maze Solver' ? (
                    <>
                      <Text style={styles.legendText}>Best Time: {bestScore} s</Text>
                      <Text style={styles.legendText}>Average Time: {averageScore} s</Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.legendText}>Best Score: {bestScore} pts</Text>
                      <Text style={styles.legendText}>Average Score: {averageScore} pts</Text>
                    </>
                  )}
                </View>
                {history.length === 0 && <Text style={styles.noDataOverlay}>No data available</Text>}
              </View>
            </View>
          );
        })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    height: '100%',
    backgroundColor: 'orange',
  },
  noDataOverlay: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: [{ translateX: -60 }, { translateY: -10 }],
    fontSize: 20,
    color: 'red',
    fontWeight: 'bold',
  },
  progressView: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 7,
    borderRadius: 20,
    marginTop: 80,
    marginBottom: 20,
    paddingTop: 10,
    alignItems: 'center',
  },
  header: {
    fontSize: 30,
    fontFamily: 'title',
    marginBottom: 20,
    textAlignVertical: 'center',
  },
  chartContainer: {
    width: '90%',
    padding: 10,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 6,
  },
  chartTitle: {
    fontSize: 16,
    fontFamily: 'title',
    color: 'black',
  },
  legendContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  legendText: {
    fontSize: 14,
    fontFamily: 'subTitle',
  },
  container: {
    marginBottom: 20,
    alignItems: 'center',
  },
});
