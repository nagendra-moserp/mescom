import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
    },

    optionsContainer: {
        marginVertical: 10,
        flex: 3,
        flexDirection: 'column',
    },

  optionContainer: {
    flexDirection: 'row',
    minHeight: 80,
    paddingHorizontal: 10,
  },

    optionIcon: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    optionData: {
        flex: 3,
        justifyContent: 'center',
        alignItems: 'flex-start',
        borderBottomColor: ColorTheme.GRAY_LIGHT,
        borderBottomWidth: 1,
    },

    optionHeader: {
        fontSize: 15,
        color: ColorTheme.BLUE,
    },

    optionNavigator: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },

    logoutButton: {
        marginTop: 10,
        paddingRight: 10,
        borderBottomWidth: 1,
        borderBottomColor: ColorTheme.WHITE,
    },

    optionNavigationIcon: {
        fontSize: 20,
        color: ColorTheme.GRAY_DARK,
    },

    optionDescription: {
        fontSize: 15,
        color: ColorTheme.GRAY_DARK,
    },
});
