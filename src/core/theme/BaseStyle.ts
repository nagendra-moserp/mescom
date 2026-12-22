import { StyleSheet } from "react-native";
import { ColorTheme, FontTheme } from "./Colors";

export const BaseStyle = StyleSheet.create({
    BaseButtonStyle: {
        height: 40,
        borderRadius: 6,
        alignItems: "center",
        justifyContent: "center",
        width: "90%",
        marginVertical: 10,
    },
    BaseCenterAlignment: {
        justifyContent: "center",
        alignItems: "center",
    },
    HeaderNavigationIcon: {
        color: ColorTheme.BLUE,
        fontSize: FontTheme.BACK_ICON_SIZE,
    },
    DataView: {
        marginVertical: 3,
        paddingHorizontal: 10,
        paddingVertical: 5,
        backgroundColor: "rgba(255, 255, 255, 0.3)",
        borderRadius: 4,
    },
});
