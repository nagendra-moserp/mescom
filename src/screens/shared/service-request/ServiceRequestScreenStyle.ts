import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'column',
        alignItems: 'center',
    },

    controlContainer: {
        width: '100%',
        minHeight: 40,
        paddingHorizontal: 20,
    },
    schemeContainer: {
        marginHorizontal: 5,
        paddingVertical: 5,
        marginVertical: 2,
        paddingHorizontal: 10,
        borderRadius: 6,
        backgroundColor: ColorTheme.BLUE,
        minHeight: 40,
    },

    emptyConatiner: {
        padding: 20,
        justifyContent: 'center',
        alignItems: 'center',
    },
});
