import { ColorTheme } from 'core/theme/Colors';
import { StyleSheet } from 'react-native';

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    buttonContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        marginHorizontal: 20,
        justifyContent: 'center',
    },
    imageButtonContainer: {
        // position: 'absolute',
        // bottom: 10,
        justifyContent: 'space-between',
        paddingVertical: 20,
        paddingHorizontal: 40,
        flexDirection: 'row',
        backgroundColor: ColorTheme.BLUE,
    },
    button: {
        alignItems: 'center',
        flexDirection: 'row',
    },
});
