import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Checkbox } from 'react-native-paper';
import {
  widthPercentageToDP as wp,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';

const RememberMeCheckbox = ({ checked, onChange }) => {
  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onChange(!checked)}
      activeOpacity={0.8}
    >
      <Checkbox
        status={checked ? 'checked' : 'unchecked'}
        color="#2B4E48"
      />
      <Text style={styles.text}>Remember Me</Text>
    </TouchableOpacity>
  );
};

export default RememberMeCheckbox;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: hp('1%'),
  },
  text: {
    fontSize: 14,
    color: '#2B4E48',
  },
});
