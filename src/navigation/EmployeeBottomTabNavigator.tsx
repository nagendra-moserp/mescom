import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {
  GetEmployeeTabBarOptions,
  getTabBarIcon,
} from './NavigationUtilityFunctions';
import {Geti18Name} from '../i18n/i18n';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Icon} from '../core/theme/Themed';
import {ColorTheme, ColorTheme2} from '../core/theme/Colors';
import {EmployeeDashboardScreen} from '../screens/auth/my-info/employee/employee-dashboard/EmployeeDashboardScreen';
import {EmployeeOutagesScreen} from '../screens/auth/my-info/employee/employee-outages/EmployeeOutagesScreen';
import {MyOutageListScreen} from '../screens/auth/my-info/employee/my-outage-list/MyOutageListScreen';
import {SearchAccountScreen} from '../screens/auth/my-info/employee/search-account/SearchAccountScreen';

//#region Auth routes

const employeeBottomTab = createBottomTabNavigator();

export function EmployeeBottomTabNavigator() {
  const option = GetEmployeeTabBarOptions();

  return (
    <employeeBottomTab.Navigator
      initialRouteName="Home"
      screenOptions={{...option, headerShown: false}}>
      <employeeBottomTab.Screen
        name={Geti18Name('Home') as any}
        component={EmployeeDashboardScreenNavigator}
        options={({navigation, route}) =>
          getEmployeeTabBarScreenOptions('md-home', 'Iconincs')
        }
      />
      <employeeBottomTab.Screen
        name={Geti18Name('Outages') as any}
        component={EmployeeOutagesNavigator}
        options={({navigation, route}) =>
          getEmployeeTabBarScreenOptions('report-problem', 'MaterialIcons')
        }
      />

      <employeeBottomTab.Screen
        name={Geti18Name('My Outages') as any}
        component={MyOutagesNavigator}
        options={({navigation, route}) =>
          getEmployeeTabBarScreenOptions('report-problem', 'MaterialIcons')
        }
      />
      <employeeBottomTab.Screen
        name={Geti18Name('Search') as any}
        component={SearchAccountNavigator}
        options={({navigation, route}) =>
          getEmployeeTabBarScreenOptions('account-search', 'MC')
        }
      />
    </employeeBottomTab.Navigator>
  );
}

const employeeDashboardScreenStack = createNativeStackNavigator();

export function EmployeeDashboardScreenNavigator() {
  return (
    <employeeDashboardScreenStack.Navigator>
      <employeeDashboardScreenStack.Screen
        name="EmployeeDashboardScreen"
        component={EmployeeDashboardScreen}
        options={{
          headerShown: false,
        }}
      />
    </employeeDashboardScreenStack.Navigator>
  );
}

const employeeOutagesStack = createNativeStackNavigator();

function EmployeeOutagesNavigator() {
  return (
    <employeeOutagesStack.Navigator initialRouteName="EmployeeOutagesScreen">
      <employeeOutagesStack.Screen
        name="EmployeeOutagesScreen"
        component={EmployeeOutagesScreen}
        options={EmployeeOutagesScreen.navigationOptions as any}
      />
    </employeeOutagesStack.Navigator>
  );
}
const myOutagesStack = createNativeStackNavigator();

function MyOutagesNavigator() {
  return (
    <myOutagesStack.Navigator initialRouteName="MyOutageListScreen">
      <myOutagesStack.Screen
        name="MyOutageListScreen"
        component={MyOutageListScreen}
        options={MyOutageListScreen.navigationOptions as any}
      />
    </myOutagesStack.Navigator>
  );
}

const searchAccountStack = createNativeStackNavigator();

function SearchAccountNavigator() {
  return (
    <searchAccountStack.Navigator initialRouteName="SearchAccountScreen">
      <searchAccountStack.Screen
        name="SearchAccountScreen"
        component={SearchAccountScreen}
        options={SearchAccountScreen.navigationOptions as any}
      />
    </searchAccountStack.Navigator>
  );
}

//#endregion

function getEmployeeTabBarScreenOptions(
  name: string,
  type: string,
  custom = false,
): {} {
  return {
    tabBarIcon: (data: any) => {
      const color =
        ColorTheme.BLUE == data.color ? ColorTheme2(true).BLUE : data.color;
      return custom ? (
        getTabBarIcon(name, data.color)
      ) : (
        <Icon name={name} color={color} type={type} />
      );
    },
    // tabBarVisible: isTabBarVisible(navigation, route, routeLevel),
  };
}
