import { StyleSheet } from 'react-native';

export const gameStyles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'orange', 
    paddingTop:70,
  },
  gameArea: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffcc80', 
    borderRadius: 20,
    padding: 10,
    borderWidth: 7,
    borderColor: 'black'
  },
  scoresContainer: {
    flexDirection: 'row',
    height: '7%',
    width: '100%',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffdab9', // Light background for score
    borderRadius: 15,
    borderWidth:3,
  },
  startButton: {
    backgroundColor: '#ffa726', // Playful orange button
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 30,
    borderWidth: 3,
  },
  startButtonText: {
    textAlign:'center',
    fontFamily: 'title',
    fontSize:20
  },
  results: {
    alignItems: 'center',
    backgroundColor: '#ffe0b2',
    borderRadius: 20,
    borderWidth:5,
    padding: 15,
  },
  resultText: {
    fontSize: 22,
    color: '#8d6e63',
    fontFamily: 'subTitle',
    paddingBottom: 4,
  },
  score: {
    padding: 10,
    fontSize: 18,
    color: '#5d4037',
    fontFamily: 'title',
  },
});
