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
        paddingHorizontal: 20,
    },

    controlContainer: {
        // minHeight: 40,
        width: "95%",
        // justifyContent: "center",
        alignSelf: "center",
    },

    buttonContainer: {
        minHeight: 40,
        width: "100%",
        alignItems: "center",
        // marginBottom: 30,
    },
});
