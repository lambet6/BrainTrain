import { StyleSheet } from 'react-native';

export const containerStyles = StyleSheet.create({
    container: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'orange',
      paddingTop:70,
    },
    contentArea: {
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: '#ffcc80', 
      borderRadius: 20,
      padding: 10,
      borderWidth: 7,
      borderColor: 'black', 
    },
  
  })
    
  export const buttonStyles = StyleSheet.create({
    regular: {
      backgroundColor: '#ffa726', 
      paddingHorizontal: 30,
      paddingVertical: 12,
      borderRadius: 30,
      borderWidth: 3,
    },
    text: {
      textAlign:'center',
      fontFamily: 'title',
      fontSize:20
    },
  });

  export const textStyles = StyleSheet.create({
    title: {
      alignSelf: 'center', 
        fontFamily: 'title', 
        fontSize: 50,
        paddingBottom:15
    },
    subTitle: {
      paddingHorizontal: 25,
      textAlign: 'center',
      fontFamily: 'subTitle',
      fontSize: 22,
      paddingBottom:25
    },
    paragraph: {
      paddingHorizontal: 15,
      fontFamily: 'regular'
    }
  });
  