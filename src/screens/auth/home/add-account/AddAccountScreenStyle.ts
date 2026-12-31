import { StyleSheet } from "react-native";

export const Styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: "column",
        alignItems: "center",
        paddingTop: 16,
    },

    labelContainer: {
        height: 40,
        justifyContent: "center",
        paddingHorizontal: 20,
    },

    accountContainer: {
        // minHeight: 40,
        width: "90%",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
    },

    buttonContainer: {
        height: 60,
        width: "100%",
        alignItems: "center",
    },
});
