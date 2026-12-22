import { StyleSheet } from "react-native";

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: "column",
        // alignItems: "center",
    },

    labelContainer: {
        height: 40,
        justifyContent: "center",
        alignSelf: "flex-start",
    },

    accountContainer: {
        width: "100%",
        alignItems: "center",
        paddingHorizontal: 20,
        marginBottom: 20,
    },

    buttonContainer: {
        minHeight: 40,
        width: "100%",
        alignItems: "center",
    },
});
