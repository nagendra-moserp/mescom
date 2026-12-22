import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
  },

  profileContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 50,
  },

  profileImageContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileImage: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 70,
    backgroundColor: ColorTheme.WHITE,
    width: 70,
    height: 70,
  },
  profileDataContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInfoContainer: {
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileInfo: {
    width: '100%',
    minHeight: 40,
    paddingHorizontal: 20,
  },
  profileOptionsData: {
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  profileOptionsHeader: {
    fontSize: 15,
    color: ColorTheme.BLUE,
  },

  buttonContainer: {
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
});
