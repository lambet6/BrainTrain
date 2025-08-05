import { View, Text, Image, Animated } from 'react-native';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler';
import { Cell, Section, TableView } from 'react-native-tableview-simple';
import { textStyles } from '../AppStyles';

const games = [
  { title: "Reaction Time", route: "ReactionGame", imageURI: require('../assets/thumbnails/Reaction.jpg') },
  { title: "Numerical Memory", route: "NumericalGame", imageURI: require('../assets/thumbnails/Numerical.jpg') },
  { title: "Visual Memory", route: "VisualGame", imageURI: require('../assets/thumbnails/Visual.jpg') },
  { title: "Maze Solver", route: "MazeSolver", imageURI: require('../assets/thumbnails/Maze.jpg') },
];

export function HomeScreen({ scrollY, navigation }) {
  return (
    <GestureHandlerRootView>
      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
        scrollEventThrottle={16}
      >
        <View style={styles.welcomeView}>
          <Text style={textStyles.title}>Welcome</Text>
          <Text style={textStyles.subTitle}>Fun, quick exercises to sharpen your cognitive skills</Text>
          <Text style={textStyles.paragraph}>
            Start playing now and track your progress as you strengthen your brain every day. Ready to give your brain a workout? Pick a game below!
          </Text>
        </View>
        <TableView>
          <Section hideSeparator hideSurroundingSeparators>
            {games.map((game) => (
              <HomescreenCell
                key={game.title}
                title={game.title}
                imgUri={game.imageURI}
                action={() => navigation.navigate(game.title)}
                backgroundColor="transparent"
              />
            ))}
          </Section>
        </TableView>
      </ScrollView>
    </GestureHandlerRootView>
  );
}

const HomescreenCell = (props) => (
  <Cell
    {...props}
    contentContainerStyle={{ height: 250 }}
    backgroundColor="transparent"
    highlightUnderlayColor="orange"
    onPress={props.action}
    cellContentView={
      <View style={styles.gamePreview}>
        <Image style={styles.thumbnails} resizeMode="cover" source={props.imgUri} />
        <Text style={styles.cellText}>{props.title}</Text>
      </View>
    }
  />
);

const styles = StyleSheet.create({
  scroll: {
    height: '100%',
    backgroundColor: 'orange',
    paddingTop: 30,
  },
  welcomeView: {
    flex: 1,
    backgroundColor: 'white',
    borderWidth: 7,
    borderRadius: 20,
    paddingVertical: 20,
    alignItems: 'center',
    marginTop: 50,
  },
  gamePreview: {
    flex: 1,
    paddingBottom: 30,
  },
  thumbnails: {
    flex: 1,
    width: '100%',
    borderRadius: 20,
    borderColor: 'black',
    borderWidth: 7,
  },
  cellText: {
    fontFamily: 'title',
    fontSize: 30,
    position: 'absolute',
    top: '10%',
    left: '5%',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 10,
  },
});
