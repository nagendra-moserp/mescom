import * as React from 'react';
import {ColorSchemeName} from 'react-native';
import {
  NavigationContainer,
  DefaultTheme,
  DarkTheme,
} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {
  SharedNavigator,
  UnAuthBottomTabNavigator,
  UnAuthNavigator,
} from './UnAuthBottomTabNavigator';
// import LinkingConfiguration from './LinkingConfiguration';
// import { AuthLoadingScreen } from '../screens/AuthLoadingScreen';
import UserContext, {isStaffOrFieldUser} from '../context/UserContext';
// import {
//     AuthBottomTabNavigator,
//     AuthNavigator,
// } from './AuthBottomTabNavigator';
import {GetStackOptions} from './NavigationUtilityFunctions';
import {AuthBottomTabNavigator, AuthNavigator} from './AuthBottomTabNavigator';
// If you are not familiar with React Navigation, we recommend going through the
// "Fundamentals" guide: https://reactnavigation.org/docs/getting-started

// A root stack navigator is often used for displaying modals on top of all other content
// Read more here: https://reactnavigation.org/docs/modal
const Stack = createNativeStackNavigator();

export default function Navigation({
  colorScheme,
}: {
  colorScheme: ColorSchemeName;
}) {
  const appContext: any = React.useContext(UserContext);
  let initialRouteName = 'UnAuth';
  // let initialRouteName = 'Auth';
  if (appContext.user) {
    initialRouteName = isStaffOrFieldUser(appContext.user)
      ? 'AuthStack'
      : 'Auth';
  }
  return (
    <NavigationContainer
      // linking={LinkingConfiguration}
      theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}
      ref={navigationRef as any}>
      <Stack.Navigator
        initialRouteName={initialRouteName}
        screenOptions={{headerShown: false, animation: 'slide_from_right'}}>
        <Stack.Screen name="Auth" component={AuthBottomTabNavigator} />
        <Stack.Screen name="UnAuth" component={UnAuthBottomTabNavigator} />

        <Stack.Screen
          name="AuthStack"
          component={AuthNavigator}
          options={({navigation, route}) =>
            GetStackOptions(navigation, route, false, '')
          }
        />
        <Stack.Screen
          name="UnAuthStack"
          component={UnAuthNavigator}
          options={({navigation, route}) =>
            GetStackOptions(navigation, route, false, '')
          }
        />

        <Stack.Screen
          name="Shared"
          component={SharedNavigator}
          options={({navigation, route}) =>
            GetStackOptions(navigation, route, false, '')
          }
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export const navigationRef = React.createRef();

export function navigateFromApp(name: any, params: any) {
  (navigationRef as any).current?.navigate(name, params);
}
