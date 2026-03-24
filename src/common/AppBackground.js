import React from 'react';
import LinearGradient from 'react-native-linear-gradient';
import { GRADIENT } from '../theme/Theme';

const AppBackground = ({ children }) => {
  return (
    <LinearGradient
      colors={GRADIENT.primary}
     
      style={{ flex: 1 }}
    >
      {children}
    </LinearGradient>
  );
};

export default AppBackground;