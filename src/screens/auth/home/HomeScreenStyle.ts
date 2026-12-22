import {StyleSheet} from 'react-native';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../core/theme/StyledText';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
  },
  icon: {
    fontSize: 60,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  rupee: {
    width: 16,
    height: 16,
    marginVertical: 2,
  },
  accountDetailsContainer: {
    minHeight: 80,
    width: '100%',
    flexDirection: 'row',
    paddingVertical: 10,
    marginTop: 5,
    paddingHorizontal: 10,
  },
  contactOptionsContainer: {
    width: '100%',
    paddingVertical: 5,
    marginTop: 5,
    paddingHorizontal: 10,
  },
  accountOptionsContainer: {
    width: '100%',
    paddingVertical: 5,
    marginTop: 5,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  webViewHeader: {
    paddingHorizontal: 20,
    color: ColorTheme.BLUE,
    paddingVertical: 10,
  },
  refreshButton: {
    height: 50,
    borderWidth: 1,
    ...BaseScreenStyle.BaseCenterAlignment,
    width: '95%',
    margin: 10,
    padding: 10,
    borderColor: ColorTheme.GRAY_LIGHT,
    borderRadius: 6,
  },
  lastBillInfoContainer: {
    height: 60,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
    marginTop: 5,
  },
  statusInfoContainer: {
    minHeight: 60,
    width: '100%',
    marginTop: 5,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 6,
    // opacity: 0.7,
  },
  header: {
    // position: "absolute",
    // top: 0,
    // left: 0,
    // right: 0,
    backgroundColor: ColorTheme.BLUE,
    // height: 100,
    overflow: 'hidden',
    // flexDirection: "row",
    // paddingTop: 20,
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
    minWidth: 60,
    height: 25,
    borderWidth: 1,
    borderColor: ColorTheme.BLUE,
    alignItems: 'center',
    paddingHorizontal: 5,
    marginVertical: 5,
  },
  HomeOptionIcon: {
    width: '26%',
    ...BaseStyle.BaseCenterAlignment,
  },
});
