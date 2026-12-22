import React, {Component, ReactNode} from 'react';
import NetInfo from '@react-native-community/netinfo';
import {
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  Keyboard,
  TouchableWithoutFeedback,
} from 'react-native';
import {BaseStateModel, IBasePropsModel} from '../../models/BaseScreenModel';
import {BGView, Icon, StatusBar, Text, View} from '../../theme/Themed';
import {ColorTheme, FontTheme} from '../../theme/Colors';
import {BaseScreenStyle} from '../../theme/StyledText';
import {USE_LOCAL_SERVER} from '../../constants/AppConstants';

export abstract class BaseScreenComponentNoFeedback<T> extends Component<
  IBasePropsModel,
  BaseStateModel<T>
> {
  private navigationFocusListener: any;
  private netInfoListener: any;
  protected loadOnlyOnUpdate = false;
  statusBarColor: 'light' | 'dark';
  addBaseMargin = false;
  protected isEmployee = false;
  constructor(props: any, initialScreenData?: T) {
    super(props);
    this.state = {
      data: initialScreenData as any,
      routeData: {},
      screenLoading: true,
      isInternetReachable: false,
      inProgress: false,
    };
    this.statusBarColor = 'dark';
    this.setupSubscription();
  }

  /*

    Resources: 
    .........
    https://blog.usejournal.com/understanding-react-native-component-lifecycle-api-d78e06870c6d
    https://medium.com/react-ecosystem/react-components-lifecycle-ce09239010df

    React Native Life Cycle Hooks
    .............................
    1. Initialization
       this.props and this.state by implementing getDefaultProps() and getInitialState() respectively.

    2. Mounting
       componentWillMount() - this method is invoked only once before rendring - used generally to fetch data
       render() - UI element is rendered
       componentDidMount()-  invoked once after the native UI for this component has finished rendering - good place to do some work on data.
                             updating the state will invoke the render() method again
    3. Updating
       componentWillReceiveProps(),shouldComponentUpdate(), componentWillUpdate(), render(), componentDidUpdate().

    2. Unmounting
       componentWillUnmount().
    */

  /* 
      Navigation Life Cycle Hooks
      ...........................
      willFocus - the screen will focus
      didFocus - the screen focused (if there was a transition, the transition completed)
      willBlur - the screen will be unfocused
      didBlur - the screen unfocused (if there was a transition, the transition completed)
   */

  render() {
    this.setComponentData();
    return <BGView style={Styles.container}>{this.renderBGView()}</BGView>;
  }

  private renderBGView() {
    if (this.state.screenLoading) {
      return this.renderLoadingScreen();
    } else if (!this.state.isInternetReachable) {
      return this.renderView(this.renderNetworkDown());
    } else {
      return this.renderView(this.renderScreen());
    }
  }

  componentDidMount() {
    // console.log(this)
    // console.log(
    //     `base screen on mount PARENT - ${this.props.route.name} componentDidMount`
    // );
    this.loadScreenComponent();
    this.setupNetInfoListener();
  }

  componentWillUnmount() {
    // console.log(
    //     `base screen PARENT - ${this.props.route.name} componentWillUnmount`
    // );
    this.unloadComponent();
    this.removeSubscription();
  }

  /**
   * Method to render screen.
   * return your react native view
   */
  protected abstract renderScreen(): ReactNode;

  /**
   * Override method to set component object data.
   */
  protected setComponentData(): void {}

  protected renderView(childView: ReactNode): ReactNode {
    return (
      <React.Fragment>
        <View style={Styles.container}>
          <StatusBar type={this.statusBarColor} isEmployee={this.isEmployee} />
          {/* <TouchableWithoutFeedback
                        onPress={Keyboard.dismiss}
                        accessible={false}
                    > */}
          <SafeAreaView style={[Styles.container]}>{childView}</SafeAreaView>
          {/* </TouchableWithoutFeedback> */}
        </View>
        {this.addBaseMargin ? (
          <View style={{height: '10%', width: '100%'}}></View>
        ) : null}
      </React.Fragment>
    );
  }

  protected renderLoadingScreen(statusBarColor?: string): ReactNode {
    return (
      <View style={Styles.container}>
        <StatusBar type={this.statusBarColor} isEmployee={this.isEmployee} />
        <SafeAreaView style={Styles.container}>
          {this.renderLoading()}
        </SafeAreaView>
      </View>
    );
  }

  protected renderLoading(): ReactNode {
    return (
      <View style={Styles.activityIndicatorContainer}>
        <ActivityIndicator
          size={'large'}
          color={ColorTheme.BLUE}
          style={Styles.activityIndicator}></ActivityIndicator>
      </View>
    );
  }

  private renderNetworkDown(): ReactNode {
    return (
      <View
        style={[
          Styles.container,
          {justifyContent: 'center', alignItems: 'center'},
        ]}>
        <Icon name="cloud-alert" type="MaterialCommunityIcons" size={50}></Icon>
        <Text type="H">Offline</Text>
        <Text>Please check your connection.</Text>
      </View>
    );
  }

  /**
   * Method to navigate within the app.
   * Pass newData as object with updated values.
   * @Type1 Option - @param data as value
   * @Type2 Nested Option - @param data as navigation object {screen:string,params:value}
   */
  protected navigateTo = (path: string, data?: any, reset?: boolean): void => {
    if (reset) {
      this.props.navigation.reset({
        index: 0,
        routes: [{name: path}],
      });
    } else {
      this.props.navigation.navigate(path, data);
    }
  };

  /**
   * Override this method to load your async and promise data before component load.
   */
  protected loadData(): Promise<any> {
    return Promise.resolve();
  }

  /**
   * Override this method to set state data before component load.
   */
  protected setupData(): void {
    this.setState({screenLoading: false});
  }
  /**
   * Override this method to load your async and promise data before component mount.
   */
  protected loadDataOnMount(): Promise<any> {
    return Promise.resolve();
  }

  /**
   * Override this method to set state data before component mount.
   */
  protected setupDataOnMount(): void {
    this.setState({screenLoading: false});
  }

  /**
   * Updates component/screen state.
   * Pass newData as object with updated values.
   */
  protected updateStateData(newData: T): void {
    const data = {...this.state.data, ...newData};
    this.setState({data});
  }

  protected loadScreenComponent(routeChange?: boolean) {
    this.setRouteData();
    if (routeChange) {
      // console.log(this.context.user)
      if (this.loadOnlyOnUpdate) {
        if (
          this.props.route?.params &&
          this.props.route.params.update
          //   ||
          //   this.context.user.updateHomeScreen
        ) {
        } else {
          return;
        }
      }
    }

    this.setState({screenLoading: true});
    this.loadData()
      .catch(() => {})
      .then(() => {
        this.setupData();
      });
  }

  protected unloadComponent() {}

  protected loadScreenComponentOnMount() {
    this.setRouteData();
    this.setState({screenLoading: true});
    this.loadDataOnMount()
      .catch(() => {})
      .then(() => {
        this.setupDataOnMount();
      });
  }

  private setupNavigationListener(): void {
    this.navigationFocusListener = this.props.navigation.addListener(
      'focus',
      (data: any) => {
        this.loadScreenComponent(true);
      },
    );
  }

  private setupNetInfoListener(): void {
    const updateNetState = (state: any) => {
      const reachable =
        state?.isInternetReachable === true ||
        (Boolean(state?.isConnected) &&
          (USE_LOCAL_SERVER || state?.isInternetReachable === null));
      this.setState({
        isInternetReachable: reachable,
      });
    };
    NetInfo.fetch().then(updateNetState).catch(() => {});
    this.netInfoListener = NetInfo.addEventListener(updateNetState);
  }

  private setupSubscription(): void {
    this.setupNavigationListener();
  }

  private removeSubscription(): void {
    this.navigationFocusListener?.();
    this.netInfoListener?.();
  }

  private setRouteData(): void {
    // console.log('route', this.props.route.params)
    this.setState({routeData: this.props.route.params});
  }
}

const Styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  textInput: {
    borderRadius: 4,
    fontSize: FontTheme.CONTROL_LABEL,
    paddingHorizontal: 5,
    paddingVertical: 2,
    height: 35,
  },
  activityIndicatorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 1,
    ...BaseScreenStyle.BaseCenterAlignment,
  },
  activityIndicator: {
    backgroundColor: ColorTheme.WHITE,
    width: 45,
    height: 45,
    borderRadius: 45,
    justifyContent: 'center',
  },
});
