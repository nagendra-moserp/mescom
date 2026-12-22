import {StyleSheet} from 'react-native';
import Layout from '../../../core/constants/Layout';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        width: Layout.window.width,
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    headerContainer: {
        flexDirection: 'row',
        flex: 1,
        justifyContent: 'flex-end',
        alignItems: 'center',
    },
    headerIcon: {
        position: 'relative',
        width: 35,
        height: 40,
        ...BaseStyle.BaseCenterAlignment,
    },
    notificationCountConatiner: {
        position: 'absolute',
        right: 6,
        top: 9,
        width: 15,
        height: 15,
        borderRadius: 15,
        backgroundColor: ColorTheme.WHITE,
        ...BaseStyle.BaseCenterAlignment,
    },
    billHeader: { color: ColorTheme.BLUE, marginVertical: 5 },
    billRowData: {
        flexDirection: 'row',
        alignItems: 'center',
        opacity: 1,
    },
    billLabelContainer: {
        width: '30%',
    },
    billOptionText: {
        // minHeight: 40,
        marginLeft: 5,
        flexDirection: 'row',
        alignItems: 'center',
    },
    billOptionControl: {
        // minHeight: 40,
        marginLeft: 20,
        width: '40%',
    },
    buttonContainer: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
});
