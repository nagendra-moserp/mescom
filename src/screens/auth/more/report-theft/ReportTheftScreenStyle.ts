import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
  },

  controlContainer: {
    // minHeight: 40,
    width: '90%',
    // justifyContent: "center",
    alignItems: 'center',
    paddingVertical: 20,
    height: 120,
  },

  buttonContainer: {
    minHeight: 40,
    width: '100%',
    alignItems: 'center',
    // marginBottom: 30,
  },
  imageReplaceIcon: {
    position: 'absolute',
    backgroundColor: ColorTheme.BLUE,
    bottom: 0,
    left: '45%',
    borderRadius: 6,
  },
});
