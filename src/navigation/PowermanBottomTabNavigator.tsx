import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  GetEmployeeStackOptions,
  GetEmployeeTabBarOptions,
} from './NavigationUtilityFunctions';
import {Icon} from '../core/theme/Themed';
import {ColorTheme, ColorTheme2} from '../core/theme/Colors';
import {PowermanDashboardScreen} from '../screens/auth/my-info/employee/powerman/PowermanDashboardScreen';
import {PowermanTaskListScreen} from '../screens/auth/my-info/employee/powerman/PowermanTaskListScreen';
import {ComplaintLifecycleDetailScreen} from '../screens/auth/my-info/employee/partb/ComplaintLifecycleDetailScreen';
import {EmployeeProfileScreen} from '../screens/auth/my-info/employee/employee-dashboard/emlpoyee-profile/EmployeeProfileScreen';

const powermanTab = createBottomTabNavigator();

export function PowermanBottomTabNavigator() {
  const option = GetEmployeeTabBarOptions();

  return (
    <powermanTab.Navigator
      initialRouteName="PowermanHome"
      screenOptions={{...option, headerShown: false}}>
      <powermanTab.Screen
        name="PowermanHome"
        component={PowermanHomeStackNavigator}
        options={{
          title: 'My Tasks',
          tabBarIcon: (data: any) => (
            <Icon
              name="md-home"
              type="Iconincs"
              color={
                ColorTheme.BLUE == data.color ? ColorTheme2(true).BLUE : data.color
              }
            />
          ),
        }}
      />
      <powermanTab.Screen
        name="PowermanTasks"
        component={PowermanTasksStackNavigator}
        options={{
          title: 'Assigned List',
          tabBarIcon: (data: any) => (
            <Icon
              name="clipboard-list"
              type="MC"
              color={
                ColorTheme.BLUE == data.color ? ColorTheme2(true).BLUE : data.color
              }
            />
          ),
        }}
      />
      <powermanTab.Screen
        name="PowermanProfile"
        component={PowermanProfileStackNavigator}
        options={{
          title: 'Profile',
          tabBarIcon: (data: any) => (
            <Icon
              name="account"
              type="MC"
              color={
                ColorTheme.BLUE == data.color ? ColorTheme2(true).BLUE : data.color
              }
            />
          ),
        }}
      />
    </powermanTab.Navigator>
  );
}

const homeStack = createNativeStackNavigator();
function PowermanHomeStackNavigator() {
  return (
    <homeStack.Navigator>
      <homeStack.Screen
        name="PowermanDashboardScreen"
        component={PowermanDashboardScreen}
        options={{headerShown: false}}
      />
      <homeStack.Screen
        name="PowermanTaskListScreen"
        component={PowermanTaskListScreen}
        options={PowermanTaskListScreen.navigationOptions as any}
      />
      <homeStack.Screen
        name="ComplaintLifecycleDetailScreen"
        component={ComplaintLifecycleDetailScreen}
        options={ComplaintLifecycleDetailScreen.navigationOptions as any}
      />
    </homeStack.Navigator>
  );
}

const tasksStack = createNativeStackNavigator();
function PowermanTasksStackNavigator() {
  return (
    <tasksStack.Navigator>
      <tasksStack.Screen
        name="PowermanTaskListTab"
        component={PowermanTaskListScreen}
        options={PowermanTaskListScreen.navigationOptions as any}
      />
      <tasksStack.Screen
        name="ComplaintLifecycleDetailScreen"
        component={ComplaintLifecycleDetailScreen}
        options={ComplaintLifecycleDetailScreen.navigationOptions as any}
      />
    </tasksStack.Navigator>
  );
}

const profileStack = createNativeStackNavigator();
function PowermanProfileStackNavigator() {
  return (
    <profileStack.Navigator>
      <profileStack.Screen
        name="PowermanProfileScreen"
        component={EmployeeProfileScreen}
        options={({navigation}) =>
          GetEmployeeStackOptions(navigation, false, '')
        }
      />
    </profileStack.Navigator>
  );
}
