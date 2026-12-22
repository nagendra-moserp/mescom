import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'column',
  },

  profileContainer: {
    minHeight: 200,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 40,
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
    marginVertical: 10,
  },

  profileInfo: {
    height: 60,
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
});
