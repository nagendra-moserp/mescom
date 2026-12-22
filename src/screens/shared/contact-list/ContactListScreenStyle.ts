import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },

  schemeContainer: {
    marginHorizontal: 5,
    paddingVertical: 5,
    marginVertical: 2,
    paddingHorizontal: 10,
    borderRadius: 6,
    backgroundColor: ColorTheme.BLUE,
    minHeight: 40,
  },

  buttonContainer: {
    minHeight: 40,
    width: '100%',
    alignItems: 'center',
    // marginBottom: 30,
  },

  emptyConatiner: {
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
