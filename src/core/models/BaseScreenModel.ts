export interface IBasePropsModel {
    navigation: any;
    route: any;
}

export interface BaseStateModel<T> {
    data: T;
    routeData: any;
    screenLoading: boolean;
    inProgress: boolean;
    isInternetReachable: boolean;
    screenFocused?: boolean;
}
export interface BaseStateModelAny {
    data: any;
    routeData: any;
    screenLoading: boolean;
    isInternetReachable: boolean;
}

export interface ScreenDataModel {}

export interface ControlErrorModel {
    valid: boolean;
    optional: boolean;
    message: string;
    emptyValidatorField?: string;
}
