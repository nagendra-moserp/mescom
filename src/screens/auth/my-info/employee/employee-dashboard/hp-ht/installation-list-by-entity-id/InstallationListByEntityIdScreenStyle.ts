import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        flex: 1,
        paddingHorizontal: 5,
    },
    connectionDataHeader: {
        flex: 1,
        height: 40,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: ColorTheme.AUTH_BLUE,
        paddingHorizontal: 10,
        justifyContent: 'center',
    },
    connectionDataText: {
        flex: 1,
        textAlign: 'center',
        fontSize: 18,
    },
    installationHeader: {
        color: ColorTheme.BLUE,
        marginTop: 30,
        marginHorizontal: 10,
    },
});
