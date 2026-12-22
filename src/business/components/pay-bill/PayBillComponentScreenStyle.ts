import {StyleSheet} from 'react-native';
import Layout from '../../../core/constants/Layout';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    width: Layout.window.width,
    // alignItems: "center",
    // flex: 1,
    // height: 200,
  },
  headerContainer: {
    width: '100%',
    justifyContent: 'flex-start',
    marginTop: 20,
    marginBottom: 10,
    marginLeft: '20%',
  },
  billOptionContainer: {
    // minHeight: 40,
    width: '100%',
    marginLeft: '20%',
    alignItems: 'flex-start',
  },
  billOption: {
    marginVertical: 5,
    width: '100%',
    flexDirection: 'row',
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
    width: '60%',
  },
  buttonContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  billHeader: {color: ColorTheme.BLUE, marginVertical: 5},
  billRowData: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
  },
  billLabelContainer: {
    width: '30%',
  },
  transactionHeader: {
    color: ColorTheme.BLUE,
    marginTop: 30,
    marginHorizontal: 10,
  },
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
  buttonControl: {
    borderRadius: 4,
    justifyContent: 'center',
    marginRight: 10,
    width: 60,
    height: 25,
    borderWidth: 1,
    borderColor: ColorTheme.BLUE,
    alignItems: 'center',
  },
});
