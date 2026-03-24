import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import AppBackground from '../common/AppBackground'
import { SafeAreaView } from 'react-native-safe-area-context'
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import Navbar from '../common/NavBar';

const UpcomingProject = () => {
  return (
   <AppBackground>
    <SafeAreaView style={styles.safeArea}>
        <Navbar/>
         <View style={{flex:1, justifyContent:"center", alignItems:"center"}}>
      <Text>Upcoming Project</Text>
    </View>
    </SafeAreaView>
   </AppBackground>
  )
}

export default UpcomingProject

const styles = StyleSheet.create({
     safeArea: { 
        flex: 1, 
         backgroundColor: 'transparent',
        paddingHorizontal: wp('4%'),
      },
})