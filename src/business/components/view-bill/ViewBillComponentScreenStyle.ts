import {StyleSheet} from 'react-native';
import Layout from '../../../core/constants/Layout';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    width: Layout.window.width,
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  headerContainer: {
    width: '100%',
    marginBottom: 10,
  },
  billInfoContainer: {
    width: '100%',
    paddingVertical: 5,
  },
  billData: {
    width: '95%',
    ...BaseStyle.DataView,
  },
  billHeader: {color: ColorTheme.BLUE, marginVertical: 5},
  billRowData: {
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 1,
    paddingVertical: 3,
    borderBottomWidth: 1,
    borderBottomColor: ColorTheme.GRAY_LIGHT,
  },
  billLabelContainer: {
    width: '42%',
  },
  billOptionText: {
    // minHeight: 40,
    marginLeft: 5,
    flexDirection: 'row',
    alignItems: 'center',
  },
  billOptionControl: {
    // minHeight: 40,
    marginLeft: 20,
    width: '40%',
  },
  buttonContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});
