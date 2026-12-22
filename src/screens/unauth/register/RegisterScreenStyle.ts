import {StyleSheet} from 'react-native';
import Layout from '../../../core/constants/Layout';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  logoContainer: {
    // flex: 4,
    height: Layout.window.height / 2.8,
    ...BaseStyle.BaseCenterAlignment,
  },
  logo: {
    width: '50%',
    height: '50%',
  },
  formContainer: {
    // flex: 1,
    flexDirection: 'column',
    // height: 100,
    alignSelf: 'center',
    width: '100%',
    ...BaseStyle.BaseCenterAlignment,
  },
  inputControlContainer: {
    flexDirection: 'row',
    width: '65%',
    borderRadius: 6,
    marginBottom: 10,
    justifyContent: 'center',
  },
  inputControlIconContainer: {
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    backgroundColor: ColorTheme.WHITE,
  },
});
