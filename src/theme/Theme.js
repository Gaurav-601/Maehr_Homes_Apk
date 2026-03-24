import { widthPercentageToDP as wp } from 'react-native-responsive-screen';

const COLORS = {
  primary: '#2B4E48',
  primaryLight: '#5F9786',
  secondary: '#A07E4A',
  white: '#FFFFFF',
  black: '#000000',
  gray: '#808080',
  lightGray: '#E8E8E8',
  danger: '#FF4C4C',
};

const GRADIENT = {
  primary: ['#EEFBF7', '#FFFFFF', '#EEFBF7'],
  secondary: ['#A07E4A', '#D2B48C'],
};

const FONT = {
  regular: 'Inter-Regular',
  medium: 'Inter-Medium',
  bold: 'Inter-Bold',
};

const FONT_SIZE = {
  sm: wp('4.2%'),
  md: wp('4.4%'),
  lg: wp('5%'),
  xl: wp('6.7%'),
};

// const RADIUS = {
//   sm: 5,
//   md: 10,
//   lg: 15,
//   xl: 20,
// };

// const SPACING = {
//   xs: 4,
//   sm: 8,
//   md: 12,
//   lg: 16,
//   xl: 20,
// };

export { COLORS, FONT, FONT_SIZE, GRADIENT };
