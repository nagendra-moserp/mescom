import {StyleSheet} from 'react-native';

export const Styles = StyleSheet.create({
    container: {
        flexDirection: 'column',
        flex: 1,
    },
    controlContainer: {
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    dateTimeContainer: {
        flex: 1.5,
        marginHorizontal: 5,
        position: 'relative',
    },
    dateContainer: {
        flexDirection: 'row',
        width: '100%',
        paddingVertical: 10,
        paddingHorizontal: 20,
    },
    buttonContainer: {
        width: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        marginVertical: 30,
    },
});
