import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    controlContainer: {
        // minHeight: 40,
        width: '95%',
        // justifyContent: "center",
        alignSelf: 'center',
    },
    header: {
        maxWidth: 75,
        minWidth: 75,
        fontSize: 12,
        textAlign: 'center',
        textAlignVertical: 'center',
    },
    subHeader: {
        maxWidth: 66,
        minWidth: 66,
        fontSize: 10,
        textAlign: 'center',
        textAlignVertical: 'center',
        marginLeft: 1,
    },
    dataHeader: {
        maxWidth: 75,
        minWidth: 75,
        justifyContent: 'center',
        paddingHorizontal: 5,
        minHeight: 30,
        borderBottomWidth: 1,
        borderRightWidth: 1,
        borderRightColor: ColorTheme.GRAY_LIGHT,
        borderBottomColor: ColorTheme.GRAY_LIGHT,
        borderTopColor: ColorTheme.GRAY_LIGHT,
        borderLeftColor: ColorTheme.GRAY_LIGHT,
    },
    dataSubHeader: {
        maxWidth: 60,
        minWidth: 60,
        justifyContent: 'center',
        paddingHorizontal: 5,
        minHeight: 30,
        borderBottomWidth: 1,
        borderRightWidth: 1,
        borderRightColor: ColorTheme.GRAY_LIGHT,
        borderBottomColor: ColorTheme.GRAY_LIGHT,
        borderTopColor: ColorTheme.GRAY_LIGHT,
    },
    input: {
        textAlign: 'center',
        fontSize: 11,
        borderRadius: 0,
        // height: 30,
    },
});
