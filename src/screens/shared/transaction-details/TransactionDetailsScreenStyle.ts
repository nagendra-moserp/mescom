import {StyleSheet} from 'react-native';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  logo: {
    width: 100,
    height: 100,
  },
  transactionContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  transactionTypeContainer: {
    flex: 1,
    ...BaseStyle.BaseCenterAlignment,
    marginBottom: 20,
  },
  transactionTypeHeader: {
    flexDirection: 'row',
    marginVertical: 5,
  },
  transactionData: {
    width: '100%',
    justifyContent: 'center',
    marginTop: 10,
  },
  transactionHeader: {color: ColorTheme.BLUE, marginVertical: 5},
  transactionRowData: {
    flexDirection: 'row',
    alignItems: 'center',
    opacity: 1,
    borderBottomWidth: 0.2,
    borderColor: ColorTheme.GRAY_LIGHT,
    paddingVertical: 5,
  },
  transactionLabelContainer: {
    width: '45%',
  },
});
