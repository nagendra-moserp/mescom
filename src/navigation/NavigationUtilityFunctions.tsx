import * as React from 'react';
import {Image} from 'react-native';

import useColorScheme from '../core/hooks/useColorScheme';
import {Icon, TouchableOpacity, View} from '../core/theme/Themed';
import Colors, {
  ColorsType,
  ColorTheme,
  ColorTheme2,
} from '../core/theme/Colors';
import {AppImages} from '../assets/images/AppImages';
import {AuthHeaderComponentScreen} from '../business/components/auth-header/AuthHeaderComponentScreen';
import {EmployeeAuthHeaderComponentScreen} from '../business/components/employee-auth-header/EmployeeAuthHeaderComponentScreen';

export function isTabBarVisible(
  navigation: any,
  route: any,
  routeLevel: number,
): boolean {
  // console.log('isTabBarVisible', route)
  const {state} = route;
  return route && state ? state.index < routeLevel : true;
  // return true
}

export function getTabBarScreenOptions(
  navigation: any,
  route: any,
  name: string,
  type: string,
  routeLevel = 1,
  custom = false,
): {} {
  return {
    tabBarIcon: (data: any) =>
      custom ? (
        getTabBarIcon(name, data.color)
      ) : (
        <Icon name={name} color={data.color} type={type} />
      ),
    // tabBarVisible: isTabBarVisible(navigation, route, routeLevel),
  };
}

export function getTabBarIcon(name: string, color: string): React.ReactNode {
  const imageName = `${name}_${
    color == ColorTheme.BLUE ? 'BLUE' : 'GRAY_DARK'
  }`;
  let height = 23,
    width = 23;
  if (name == 'home') {
    height = width = 50;
  }
  return (
    <Image source={(AppImages as any)[imageName]} style={{height, width}} />
  );
}

export function getTabBarOptions(): {} {
  const colorScheme = useColorScheme();
  return {
    tabBarStyle: {
      // borderTopColor: "red",
      shadowOpacity: 0,
      position: 'absolute',
      backgroundColor: Colors[colorScheme].tabBackground,
      borderTopLeftRadius: 15,
      borderTopRightRadius: 15,
      paddingBottom: '4%',
      paddingTop: 10,
      height: '10%',
      elevation: 0,
    },
    tabBarActiveTintColor: Colors[colorScheme].tint,

    // activeBackgroundColor: 'transparent',
    // inactiveBackgroundColor: Colors[colorScheme].background,
    tabBarInactiveTintColor: Colors[colorScheme].tabIconDefault,
    tabBarLabelStyle: {fontSize: 11, marginBottom: 2},
  };
}

export function GetStackOptions(
  navigation: any,
  route: any,
  show: boolean,
  title?: string,
  close?: boolean,
  hideBackButton?: boolean,
  fontSize?: number,
): {} {
  // const staticOption = screen ? screen : {}
  const options = {
    headerShown: show,
    title,
    headerStyle: {
      backgroundColor: ColorTheme.BLUE,
      elevation: null,
      shadowOpacity: 0.9,
    },
    headerTintColor: ColorTheme.WHITE,
    headerTitleStyle: {
      fontWeight: '500',
      fontSize: fontSize ? fontSize : 22,
    },
    // headerForceInset: { top: 'never', bottom: 'never' },
    // safeAreaInsets: { top: 0, bottom: 0 },
    headerLeft: (props: any) => {
      if (!hideBackButton) {
        return (
          <TouchableOpacity
            style={{paddingHorizontal: 10}}
            onPress={() => {
              navigation.goBack();
            }}>
            <Icon
              name={close ? 'close' : 'left'}
              type="AntDesign"
              color={ColorTheme.WHITE}></Icon>
          </TouchableOpacity>
        );
      }
    },
  };
  return {
    ...options,
    // ...(transitionPreset
    //     ? transitionPreset
    //     : TransitionPresets.SlideFromRightIOS),
  };
}

export function GetHeaderStyle(
  navigation: any,
  route: any,
  show: boolean,
  title?: string,
  headerRight?: any,
): {} {
  const options = {
    headerShown: show,
    headerTitle: title,

    headerStyle: {
      backgroundColor: ColorTheme.BLUE,
      elevation: null,
      shadowOpacity: 0.9,
    },
    headerTintColor: ColorTheme.WHITE,
    headerTitleStyle: {
      fontWeight: '500',
      fontSize: 22,
    },

    // headerRight,
  };
  return {
    ...options,
    // ...(transitionPreset
    //   ? transitionPreset
    //   : TransitionPresets.SlideFromRightIOS),
  };
}

export function GetBottomTabScreenHeaderStyle(
  navigation: any,
  route: any,
): {headerRight: any} {
  const options = {
    headerRight: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <AuthHeaderComponentScreen
          navigation={navigation}
          route={route}></AuthHeaderComponentScreen>
      </View>
    ),
  };
  return options;
}

export function GetEmployeeBottomTabScreenHeaderStyle(
  navigation: any,
  route: any,
): {} {
  const options = {
    // headerRight: () => (
    //   <View
    //     style={{
    //       flexDirection: 'row',
    //       alignItems: 'center',
    //       flex: 1,
    //       justifyContent: 'flex-end',
    //     }}>
    //     <EmployeeAuthHeaderComponentScreen
    //       navigation={navigation}
    //       route={route}></EmployeeAuthHeaderComponentScreen>
    //   </View>
    // ),

    headerLeft: () => (
      <View
        style={
          {
            // flexGrow: 1,
          }
        }>
        <View>
          <Image
            source={AppImages.home_WHITE}
            style={{height: 60, width: 60}}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
            justifyContent: 'flex-end',
          }}>
          <EmployeeAuthHeaderComponentScreen
            navigation={navigation}
            route={route}></EmployeeAuthHeaderComponentScreen>
        </View>
      </View>
    ),
  };
  return options;
}

export function GetEmployeeHomeButtonScreenHeaderStyle(
  navigation: any,
  route: any,
): {} {
  const options = {
    headerRight: () => (
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingRight: 20,
        }}
        onPress={() => {
          navigation.navigate('AuthStack', {
            screen: 'EmployeeBottomTabNavigator',
          });
        }}>
        <Icon
          type="Ionicons"
          name="md-home"
          style={{color: ColorTheme.WHITE}}
        />
      </TouchableOpacity>
    ),
  };
  return options;
}

export function GetEmployeeTabBarOptions(): {} {
  const colorScheme = useColorScheme();
  return {
    tabBarStyle: {
      // borderTopColor: "red",
      shadowOpacity: 0,
      position: 'absolute',
      backgroundColor: ColorsType(true)[colorScheme].tabBackground,
      borderTopLeftRadius: 15,
      borderTopRightRadius: 15,
      paddingBottom: '4%',
      paddingTop: 10,
      height: '10%',
      elevation: 0,
    },
    tabBarActiveTintColor: ColorsType(true)[colorScheme].tint,

    // activeBackgroundColor: 'transparent',
    // inactiveBackgroundColor: Colors[colorScheme].background,
    tabBarInactiveTintColor: ColorsType(true)[colorScheme].tabIconDefault,
    tabBarLabelStyle: {fontSize: 11, marginBottom: 2},
  };
}

export function GetEmployeeStackOptions(
  navigation: any,
  show: boolean,
  title?: string,
  close?: boolean,
  hideBackButton?: boolean,
): {} {
  // const staticOption = screen ? screen : {}
  const options = {
    headerShown: show,
    title,
    headerStyle: {
      backgroundColor: ColorTheme2(true).BLUE,
      elevation: null,
      shadowOpacity: 0.9,
    },
    headerTintColor: ColorTheme.WHITE,
    headerTitleStyle: {
      fontWeight: '500',
      fontSize: 22,
    },
    headerLeft: (props: any) => {
      if (!hideBackButton) {
        return (
          <TouchableOpacity
            style={{paddingHorizontal: 10}}
            onPress={() => {
              navigation.goBack();
            }}>
            <Icon
              name={close ? 'close' : 'left'}
              type="AntDesign"
              color={ColorTheme.WHITE}></Icon>
          </TouchableOpacity>
        );
      }
    },
  };
  return {
    ...options,
    // ...(transitionPreset
    //     ? transitionPreset
    //     : TransitionPresets.SlideFromRightIOS),
  };
}
