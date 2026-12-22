import {StyleSheet} from 'react-native';
import {ColorTheme} from '../../../../../core/theme/Colors';

export const Styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        // flex: 1,
    },
    readingListContainer: {
        flexDirection: 'column',
        marginHorizontal: 5,
        paddingHorizontal: 10,
        paddingTop: 10,
        marginBottom: 20,
    },
    readingContainer: {
        flexDirection: 'row',
        paddingLeft: 5,
    },
    readingImageContainer: {
        flexDirection: 'column',
        paddingLeft: 5,
    },
    readingData: {
        flex: 2,
        borderLeftWidth: 0.5,
        borderColor: ColorTheme.GRAY_LIGHT,
        paddingLeft: 10,
    },
});
