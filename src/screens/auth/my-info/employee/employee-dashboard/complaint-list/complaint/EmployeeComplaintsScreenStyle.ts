import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  dataRow: {
    flex: 1,
    flexDirection: 'row',
    minHeight: 20,
    paddingLeft: 5,
  },
  complaintContainer: {
    flex: 1,
    flexDirection: 'column',
    marginHorizontal: 5,
    marginVertical: 2,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 6,
  },
  dataValue: {
    flex: 1.5,
    borderLeftWidth: 0.5,
    borderColor: ColorTheme.GRAY_LIGHT,
    paddingLeft: 10,
  },
  complaintButton: {
    backgroundColor: 'transparent',
    flex: 1,
    width: undefined,
    marginHorizontal: 4,
    height: 38,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: ColorTheme.BLUE,
  },
  controlContainer: {
    // minHeight: 40,
    width: '90%',
    // justifyContent: "center",
    // alignItems: "center",
    // backgroundColor: 'red',
  },
});
