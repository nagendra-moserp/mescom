import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        flex: 1,
    },
    BillListContainer: {
        flex: 1,
        flexDirection: 'column',
        marginHorizontal: 5,
        paddingHorizontal: 10,
        paddingVertical: 10,
        borderRadius: 6,
    },
    BillContainer: {
        flex: 1,
        flexDirection: 'row',
        minHeight: 20,
        paddingLeft: 5,
    },
    BillData: {
        flex: 1.2,
        borderLeftWidth: 0.5,
        borderColor: ColorTheme.GRAY_LIGHT,
        paddingLeft: 10,
    },
});
