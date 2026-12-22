import {StyleSheet} from 'react-native';
import {ColorTheme, ColorTheme2} from '../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flexDirection: 'column',
    flex: 1,
  },
  employeeInfoContainer: {
    // flex: 1,
    justifyContent: 'center',
    height: 100,
    paddingHorizontal: 20,
    marginHorizontal: 10,
    marginVertical: 5,
    backgroundColor: ColorTheme2(true).BLUE,
    borderRadius: 6,
  },
  employeeDataRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  employeeInfo: {
    marginTop: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
    height: 150,
    justifyContent: 'center',
    borderColor: ColorTheme.GRAY_LIGHT,
    borderWidth: 1,
    flex: 1,
    minWidth: '45%',
  },
  dataTable: {flexDirection: 'column', flex: 1},
  dataTitle: {
    flex: 2,
    justifyContent: 'center',
  },
  dataText: {
    flex: 3,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingBottom: 20,
  },
  labelText: {
    fontSize: 15,
    width: 70,
  },
  labelValue: {
    color: ColorTheme.AUTH_BLUE,
    fontSize: 25,
  },
});
