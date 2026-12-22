import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {
  GetEmployeeStackOptions,
  GetStackOptions,
  getTabBarOptions,
  getTabBarScreenOptions,
} from './NavigationUtilityFunctions';
import {HomeScreen} from '../screens/auth/home/HomeScreen';
import UserContext, {
  isStaffOrFieldUser,
  resolveRoleCode,
} from '../context/UserContext';
import {GroupPayBillScreen} from '../screens/auth/home/group-pay-bill/GroupPayBillScreen';
import {PayBillScreen} from '../screens/auth/home/pay-bill/PayBillScreen';
import {ViewAccountScreen} from '../screens/auth/home/view-account/ViewAccountScreen';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {Geti18Name} from '../i18n/i18n';
import {SwitchAccountScreen} from '../screens/auth/home/switch-account/SwitchAccountScreen';
import {AddAccountScreen} from '../screens/auth/home/add-account/AddAccountScreen';
import {ViewBillScreen} from '../screens/auth/home/view-bill/ViewBillScreen';
import {ComplaintsScreen} from '../screens/auth/complaints/ComplaintsScreen';
import {CreateComplaintScreen} from '../screens/auth/complaints/create-complaint/CreateComplaintScreen';
import {NotificationListScreen} from '../screens/auth/notification-list/NotificationListScreen';
import {NotificationScreen} from '../screens/auth/notification-list/notification/NotificationScreen';
import {OutagesScreen} from '../screens/auth/outages/OutagesScreen';
import {ProfileScreen} from '../screens/auth/profile';
import {EditProfileScreen} from '../screens/auth/profile/edit-profile/EditProfileScreen';
import {MoreScreen} from '../screens/auth/more/MoreScreen';
import {MyInfoScreen} from '../screens/auth/my-info/MyInfoScreen';
import {PastPaymentScreen} from '../screens/auth/my-info/past-payments/PastPaymentScreen';
import {PastGroupPaymentScreen} from '../screens/auth/my-info/past-group-payments/PastGroupPaymentScreen';
import {PastMeterReadingListScreen} from '../screens/auth/my-info/past-meter-reading-list/PastMeterReadingListScreen';
import {PastMeterReadingScreen} from '../screens/auth/my-info/past-meter-reading-list/past-meter-reading/PastMeterReadingScreen';
import {DashboardScreen} from '../screens/auth/my-info/dashboard/DashboardScreen';
import {PastBillScreen} from '../screens/auth/my-info/past-bill/PastBillScreen';
import {FeedbackScreen} from '../screens/auth/more/feedback/FeedbackScreen';
import {SurveyListScreen} from '../screens/auth/more/survey-list/SurveyListScreen';
import {EmployeeBottomTabNavigator} from './EmployeeBottomTabNavigator';
import {PowermanBottomTabNavigator} from './PowermanBottomTabNavigator';
import {PowermanTaskListScreen} from '../screens/auth/my-info/employee/powerman/PowermanTaskListScreen';
import {ServiceStationRegisterScreen} from '../screens/auth/my-info/employee/partb/ServiceStationRegisterScreen';
import {OfficerQueueAllocateScreen} from '../screens/auth/my-info/employee/partb/OfficerQueueAllocateScreen';
import {OfficerSearchBulkScreen} from '../screens/auth/my-info/employee/partb/OfficerSearchBulkScreen';
import {ComplaintLifecycleDetailScreen} from '../screens/auth/my-info/employee/partb/ComplaintLifecycleDetailScreen';
import {ComplaintMapScreen} from '../screens/auth/my-info/employee/partb/ComplaintMapScreen';
import {OfficerReportsScreen} from '../screens/auth/my-info/employee/partb/OfficerReportsScreen';
import {CreateOutageScreen} from '../screens/auth/my-info/employee/my-outage-list/create-outage/CreateOutageScreen';
import {ComplaintListScreen} from '../screens/auth/my-info/employee/employee-dashboard/complaint-list/ComplaintListScreen';
import {EmployeeComplaintsScreen} from '../screens/auth/my-info/employee/employee-dashboard/complaint-list/complaint/EmployeeComplaintsScreen';
import {InstallationListByEntityIdScreen} from '../screens/auth/my-info/employee/employee-dashboard/hp-ht/installation-list-by-entity-id/InstallationListByEntityIdScreen';
import {HPAndHTInstallationListScreen} from '../screens/auth/my-info/employee/employee-dashboard/hp-ht/HPAndHTInstallationListScreen';
import {EmployeeProfileScreen} from '../screens/auth/my-info/employee/employee-dashboard/emlpoyee-profile/EmployeeProfileScreen';
import {EditEmployeeProfileScreen} from '../screens/auth/my-info/employee/employee-dashboard/emlpoyee-profile/edit-empolyee-profile/EditEmployeeProfileScreen';
import {ReportTheftScreen} from '../screens/auth/more/report-theft/ReportTheftScreen';
import {SubmitMeterReadingScreen} from '../screens/auth/more/submit-meter-reading/SubmitMeterReadingScreen';
import {PendingDisconnectionListScreen} from '../screens/auth/my-info/employee/employee-dashboard/pending-disconnection-list/PendingDisconnectionListScreen';
import {PendingDisconnectionListByMRCodeScreen} from '../screens/auth/my-info/employee/employee-dashboard/pending-disconnection-list/pedning-disconnection-list-by-mrcode/PendingDisconnectionListByMRCodeScreen';
import {OutageListScreen} from '../screens/auth/my-info/employee/employee-dashboard/outage-list/OutageListScreen';
import {EmployeeListOutagesScreen} from '../screens/auth/my-info/employee/employee-dashboard/outage-list/employee-list-outages/EmployeeListOutagesScreen';

//#region Auth routes

const authBottomTab = createBottomTabNavigator();

export function AuthBottomTabNavigator() {
  const option = getTabBarOptions();

  return (
    <authBottomTab.Navigator
      initialRouteName="Home"
      screenOptions={{...option, headerShown: false}}>
      <authBottomTab.Screen
        name={Geti18Name('Home')}
        component={HomeScreenNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(navigation, route, 'home', 'Entypo', 1, true)
        }
      />
      <authBottomTab.Screen
        name={Geti18Name('Complaints') as any}
        component={ComplaintsScreenNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'customerservice',
            'AntDesign',
            0,
          )
        }
      />

      <authBottomTab.Screen
        name={Geti18Name('Outages') as any}
        component={OutagesNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'report-problem',
            'MaterialIcons',
            0,
          )
        }
      />

      <authBottomTab.Screen
        name={Geti18Name('More') as any}
        component={MoreScreenNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(navigation, route, 'list', 'Foundation', 0)
        }
      />

      <authBottomTab.Screen
        name={Geti18Name('My Info') as any}
        component={MyInfoScreenNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'account',
            'MaterialCommunityIcons',
            0,
          )
        }
      />
    </authBottomTab.Navigator>
  );
}

const homeScreenStack = createNativeStackNavigator();

export function HomeScreenNavigator() {
  return (
    <homeScreenStack.Navigator
      screenOptions={{
        animation: 'slide_from_right',
      }}>
      <homeScreenStack.Screen
        name="HomeScreen"
        component={HomeScreen}
        // options={HomeScreen.navigationOptions as any}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false, 'MESCOM', undefined, true)
        }
      />
    </homeScreenStack.Navigator>
  );
}

const complaintsScreenStack = createNativeStackNavigator();

export function ComplaintsScreenNavigator() {
  return (
    <complaintsScreenStack.Navigator screenOptions={{headerLeft: () => null}}>
      <complaintsScreenStack.Screen
        name="ComplaintsScreen"
        component={ComplaintsScreen}
        options={ComplaintsScreen.navigationOptions as any}
        // options={({ navigation, route }) => getStackOptions(navigation, route, true, 'Complaints', undefined, true)}
      />
    </complaintsScreenStack.Navigator>
  );
}

const moreScreenStack = createNativeStackNavigator();

export function MoreScreenNavigator() {
  return (
    <moreScreenStack.Navigator screenOptions={{headerLeft: () => null}}>
      <moreScreenStack.Screen
        name="MoreScreen"
        component={MoreScreen}
        options={MoreScreen.navigationOptions as any}
        // options={({ navigation, route }) => getStackOptions(navigation, route, true, 'Options', undefined, true)}
      />
    </moreScreenStack.Navigator>
  );
}

const myInfoScreenStack = createNativeStackNavigator();

function MyInfoScreenNavigator() {
  return (
    <myInfoScreenStack.Navigator screenOptions={{headerLeft: () => null}}>
      <myInfoScreenStack.Screen
        name="MyInfoScreen"
        component={MyInfoScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false, '', undefined, true)
        }
      />
    </myInfoScreenStack.Navigator>
  );
}

const authStack = createNativeStackNavigator();

export function AuthNavigator() {
  let initialRouteName = 'HomeNavigator';
  const appContext: any = React.useContext(UserContext);
  if (appContext.user && isStaffOrFieldUser(appContext.user)) {
    initialRouteName =
      resolveRoleCode(appContext.user) === 'POWERMAN'
        ? 'PowermanBottomTabNavigator'
        : 'EmployeeBottomTabNavigator';
  }

  return (
    <authStack.Navigator
      screenOptions={{headerShown: false}}
      initialRouteName={initialRouteName as any}>
      <authStack.Screen name="HomeNavigator" component={HomeNavigator} />
      <authStack.Screen
        name="ComplaintsNavigator"
        component={ComplaintsNavigator}
      />

      <authStack.Screen name="MoreNavigator" component={MoreNavigator} />
      <authStack.Screen
        name="NotificationListScreen"
        component={NotificationListScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Notifications'))
        }
      />
      <authStack.Screen
        name="NotificationScreen"
        component={NotificationScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Notifications'))
        }
      />

      <authStack.Screen name="ProfileNavigator" component={ProfileNavigator} />

      <authStack.Screen name="MyInfoNavigator" component={MyInfoNavigator} />

      <authStack.Screen
        name="EmployeeBottomTabNavigator"
        component={EmployeeBottomTabNavigator}
      />
      <authStack.Screen
        name="PowermanBottomTabNavigator"
        component={PowermanBottomTabNavigator}
      />
      <authStack.Screen
        name="EmployeeNavigator"
        component={EmployeeNavigator}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false, '')
        }
      />
    </authStack.Navigator>
  );
}

const employeeStack = createNativeStackNavigator();

export function EmployeeNavigator() {
  return (
    <employeeStack.Navigator screenOptions={{headerShown: false}}>
      <employeeStack.Screen
        name="ComplaintListScreen"
        component={ComplaintListScreen}
        options={ComplaintListScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="EmployeeComplaintsScreen"
        component={EmployeeComplaintsScreen}
        options={EmployeeComplaintsScreen.navigationOptions as any}
      />

      <employeeStack.Screen
        name="PendingDisconnectionListScreen"
        component={PendingDisconnectionListScreen}
        options={PendingDisconnectionListScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="OutageListScreen"
        component={OutageListScreen}
        options={OutageListScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="EmployeeListOutagesScreen"
        component={EmployeeListOutagesScreen}
        options={EmployeeListOutagesScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="PendingDisconnectionListByMRCodeScreen"
        component={PendingDisconnectionListByMRCodeScreen}
        options={
          PendingDisconnectionListByMRCodeScreen.navigationOptions as any
        }
      />

      <employeeStack.Screen
        name="HPAndHTInstallationListScreen"
        component={HPAndHTInstallationListScreen}
        options={HPAndHTInstallationListScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="InstallationListByEntityIdScreen"
        component={InstallationListByEntityIdScreen}
        options={InstallationListByEntityIdScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="CreateOutageScreen"
        component={CreateOutageScreen}
        options={({navigation, route}) =>
          GetEmployeeStackOptions(navigation, true, 'Create Outage')
        }
      />
      <employeeStack.Screen
        name="EmployeeProfileScreen"
        component={EmployeeProfileScreen}
        options={({navigation, route}) =>
          GetEmployeeStackOptions(navigation, false, '')
        }
      />
      <employeeStack.Screen
        name="EditEmployeeProfileScreen"
        component={EditEmployeeProfileScreen}
        options={({navigation, route}) =>
          GetEmployeeStackOptions(navigation, true, Geti18Name('Edit Profile'))
        }
      />
      <employeeStack.Screen
        name="PowermanTaskListScreen"
        component={PowermanTaskListScreen}
        options={PowermanTaskListScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="ServiceStationRegisterScreen"
        component={ServiceStationRegisterScreen}
        options={ServiceStationRegisterScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="OfficerQueueAllocateScreen"
        component={OfficerQueueAllocateScreen}
        options={OfficerQueueAllocateScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="OfficerSearchBulkScreen"
        component={OfficerSearchBulkScreen}
        options={OfficerSearchBulkScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="ComplaintLifecycleDetailScreen"
        component={ComplaintLifecycleDetailScreen}
        options={ComplaintLifecycleDetailScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="ComplaintMapScreen"
        component={ComplaintMapScreen}
        options={ComplaintMapScreen.navigationOptions as any}
      />
      <employeeStack.Screen
        name="OfficerReportsScreen"
        component={OfficerReportsScreen}
        options={OfficerReportsScreen.navigationOptions as any}
      />
    </employeeStack.Navigator>
  );
}

const homeStack = createNativeStackNavigator();

function HomeNavigator({...porps}) {
  // console.log('porps', porps);
  return (
    <homeStack.Navigator
      screenOptions={{headerShown: true, headerLeft: () => null}}>
      <homeStack.Screen
        name="ViewAccountScreen"
        component={ViewAccountScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />
      {/*
            <homeStack.Screen
                name="EditAccountScreen"
                component={EditAccountScreen}
                options={({ navigation, route }) =>
                    GetStackOptions(navigation, route, true, 'Edit Account')
                }
            />
             */}
      <homeStack.Screen
        name="AddAccountScreen"
        component={AddAccountScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Add_Account_Screen.Add_Account_ID'),
          )
        }
      />

      <homeStack.Screen
        name="SwitchAccountScreen"
        component={SwitchAccountScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Switch / Add Account'),
          )
        }
      />

      <homeStack.Screen
        name="PayBillScreen"
        component={PayBillScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Pay Bill'))
        }
      />
      <homeStack.Screen
        name="GroupPayBillScreen"
        component={GroupPayBillScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Group Pay Bill'))
        }
      />
      <homeStack.Screen
        name="ViewBillScreen"
        component={ViewBillScreen}
        // options={({ navigation, route }) =>
        //     GetStackOptions(navigation, route, true, 'View Bill')
        // }
        options={ViewBillScreen.navigationOptions as any}
      />
    </homeStack.Navigator>
  );
}

const complaintsStack = createNativeStackNavigator();

function ComplaintsNavigator() {
  return (
    <complaintsStack.Navigator
      screenOptions={{headerShown: true, headerLeft: () => null}}>
      <complaintsStack.Screen
        name="CreateComplaintScreen"
        component={CreateComplaintScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Register_Complaint_Screen.Register Complaint'),
          )
        }
      />
    </complaintsStack.Navigator>
  );
}

const profileStack = createNativeStackNavigator();

function ProfileNavigator() {
  return (
    <profileStack.Navigator
      screenOptions={{headerShown: true, headerLeft: () => null}}>
      <profileStack.Screen
        name="ProfileScreen"
        component={ProfileScreen}
        options={ProfileScreen.navigationOptions as any}
      />
      <profileStack.Screen
        name="EditProfileScreen"
        component={EditProfileScreen}
        options={EditProfileScreen.navigationOptions as any}
      />
    </profileStack.Navigator>
  );
}

const outagesStack = createNativeStackNavigator();

function OutagesNavigator() {
  return (
    <outagesStack.Navigator
      initialRouteName="OutagesScreen"
      screenOptions={{headerLeft: () => null}}>
      <outagesStack.Screen
        name="OutagesScreen"
        component={OutagesScreen}
        options={OutagesScreen.navigationOptions as any}
        // options={({ navigation, route }) => getStackOptions(navigation, route, true, 'Outages', undefined, true)}
      />
    </outagesStack.Navigator>
  );
}

const moreStack = createNativeStackNavigator();

function MoreNavigator() {
  return (
    <moreStack.Navigator screenOptions={{headerLeft: () => null}}>
      <moreStack.Screen
        name="FeedbackScreen"
        component={FeedbackScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Feedback'))
        }
      />
      <moreStack.Screen
        name="ReportTheftScreen"
        component={ReportTheftScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Report Theft'))
        }
      />
      <moreStack.Screen
        name="SubmitMeterReadingScreen"
        component={SubmitMeterReadingScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Submit Meter Reading'),
          )
        }
      />
      <moreStack.Screen
        name="SurveyListScreen"
        component={SurveyListScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Surveys'))
        }
      />
    </moreStack.Navigator>
  );
}

const myInfoStack = createNativeStackNavigator();

function MyInfoNavigator() {
  return (
    <myInfoStack.Navigator screenOptions={{headerLeft: () => null}}>
      <myInfoStack.Screen
        name="PastPaymentScreen"
        component={PastPaymentScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Past Payments'))
        }
      />
      <myInfoStack.Screen
        name="PastGroupPaymentScreen"
        component={PastGroupPaymentScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Past Group Payments'),
          )
        }
      />

      <myInfoStack.Screen
        name="PastBillsScreen"
        component={PastBillScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Past Bills'))
        }
      />
      <myInfoStack.Screen
        name="DashboardScreen"
        component={DashboardScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Dashboard'))
        }
      />
      <myInfoStack.Screen
        name="PastMeterReadingScreen"
        component={PastMeterReadingScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Past Meter Reading'),
          )
        }
      />
      <myInfoStack.Screen
        name="PastMeterReadingListScreen"
        component={PastMeterReadingListScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Past Meter Reading List'),
          )
        }
      />
    </myInfoStack.Navigator>
  );
}

//#endregion
