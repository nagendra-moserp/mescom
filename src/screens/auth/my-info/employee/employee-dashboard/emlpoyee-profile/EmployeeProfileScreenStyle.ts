import {StyleSheet} from 'react-native';
import {ColorTheme, ColorTheme2} from '../../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
  },

  profileContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: ColorTheme2(true).BLUE,
    flexDirection: 'row',
    paddingTop: 50,
  },

  profileImageContainer: {
    flex: 2,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },

  profileImage: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 50,
    backgroundColor: ColorTheme.AUTH_BLUE,
    width: 50,
    height: 50,
  },

  profileDataContainer: {
    flex: 5,
    justifyContent: 'center',
    alignItems: 'flex-start',
    // paddingVertical: 30,
    // backgroundColor: "red",
  },
  profileDataEditContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
    marginRight: 10,
    // backgroundColor: 'red',
    minHeight: 150,
    width: 50,
    paddingTop: 50,
  },

  profileOptionsContainer: {
    marginVertical: 10,
    flexDirection: 'column',
  },

  profileOptions: {
    flexDirection: 'row',
    minHeight: 80,
    paddingHorizontal: 10,
  },

  profileOptionsIcons: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileOptionsData: {
    flex: 3,
    justifyContent: 'center',
    alignItems: 'flex-start',
    borderBottomColor: ColorTheme.GRAY_LIGHT,
    borderBottomWidth: 1,
  },

  profileOptionsHeader: {
    fontSize: 15,
    color: ColorTheme2(true).BLUE,
  },

  profileOptionsNavigator: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  logoutButton: {
    marginTop: 10,
    paddingRight: 10,
  },

  optionIcon: {
    fontSize: 20,
    color: ColorTheme.GRAY_DARK,
  },

  optionDescription: {
    fontSize: 15,
    color: ColorTheme.GRAY_DARK,
  },
});
