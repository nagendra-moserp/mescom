export const ColorTheme = {
    BLUE: '#009ed6', //Honey
    AUTH_BLUE: '#086da3', //Honey
    BLUE_LIGHT: '#FFFFFF',
    // BLUE_LIGHT: "#e6f8ff",
    GRAY_DARK: '#989898',
    GRAY_LIGHT: '#E9E9E9',
    BLACK: '#0c2233',
    BLACK_LIGHT: '#303f4a',
    WHITE: '#FFFFFF',
    RED: '#DE300C',
    GREEN: '#09B51A',
    ORANGE: '#FF9200',
    YELLOW: '#FFB400',
};

export const FontTheme = {
    ICON_SIZE: 30,
    BACK_ICON_SIZE: 25,
    TITLE_SIZE: 25,
    CONTROL_LABEL: 15,
    CONTROL_VALUE: 18,
};

export function ColorTheme2(employee: boolean): {
    BLUE: string; //Honey
} {
    return {
        ...ColorTheme,
        BLUE: employee ? ColorTheme.AUTH_BLUE : ColorTheme.BLUE, //Honey
    } as any;
}

export function ColorsType(auth: boolean) {
    return {
        light: {
            text: ColorTheme.GRAY_DARK,
            background: ColorTheme.BLUE_LIGHT,
            tint: ColorTheme2(auth).BLUE,
            tabIconDefault: ColorTheme.GRAY_DARK,
            tabIconSelected: ColorTheme2(auth).BLUE,
            tabBackground: ColorTheme.WHITE,
            inputBackground: ColorTheme.WHITE,
            disabledButton: ColorTheme.GRAY_DARK,
            disabledControl: ColorTheme.GRAY_LIGHT,
            shadow: ColorTheme.BLACK,
            opacityBackground: 'rgba(255, 255, 255, 0.5)',
            shadowBorderColor: ColorTheme.GRAY_LIGHT,
        },
        dark: {
            text: ColorTheme.GRAY_DARK,
            background: ColorTheme.BLACK,
            tint: ColorTheme2(auth).BLUE,
            tabIconDefault: ColorTheme.GRAY_DARK,
            tabIconSelected: ColorTheme2(auth).BLUE,
            inputBackground: ColorTheme.BLACK_LIGHT,
            tabBackground: ColorTheme.BLACK_LIGHT,
            disabledButton: ColorTheme.GRAY_DARK,
            disabledControl: ColorTheme.BLACK_LIGHT,
            shadow: ColorTheme.WHITE,
            opacityBackground: ColorTheme.BLACK_LIGHT,
            shadowBorderColor: 'transparent',
        },
    };
}

export default {
    light: {
        text: ColorTheme.GRAY_DARK,
        background: ColorTheme.BLUE_LIGHT,
        screenBackground: ColorTheme.WHITE,
        tint: ColorTheme.BLUE,
        tabIconDefault: ColorTheme.GRAY_DARK,
        tabIconSelected: ColorTheme.BLUE,
        tabBackground: ColorTheme.WHITE,
        inputBackground: ColorTheme.WHITE,
        disabledButton: ColorTheme.GRAY_DARK,
        shadow: ColorTheme.BLACK,
        opacityBackground: ColorTheme.WHITE,
        shadowBorderColor: ColorTheme.GRAY_LIGHT,
    },
    dark: {
        text: ColorTheme.GRAY_DARK,
        background: ColorTheme.BLACK,
        screenBackground: ColorTheme.BLACK,
        tint: ColorTheme.BLUE,
        tabIconDefault: ColorTheme.GRAY_DARK,
        tabIconSelected: ColorTheme.BLUE,
        inputBackground: ColorTheme.BLACK,
        tabBackground: ColorTheme.BLACK_LIGHT,
        disabledButton: ColorTheme.GRAY_DARK,
        shadow: ColorTheme.WHITE,
        opacityBackground: ColorTheme.BLACK_LIGHT,
        shadowBorderColor: 'transparent',
    },
};
