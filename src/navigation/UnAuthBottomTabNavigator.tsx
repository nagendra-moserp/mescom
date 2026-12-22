import * as React from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {
  getTabBarOptions,
  getTabBarScreenOptions,
  GetStackOptions,
} from './NavigationUtilityFunctions';
import {RegisterAgreementScreen} from '../screens/unauth/registerAgreement/RegisterAgreementScreen';
import {Alert} from 'react-native';
import {RegisterScreen} from '../screens/unauth/register/RegisterScreen';
import {OTPScreen} from '../screens/unauth/otp/OTPScreen';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {TariffScreen} from '../screens/shared/tariff/TariffScreen';
import {Geti18Name} from '../i18n/i18n';
import {EnergyChargesScreen} from '../screens/shared/energy-charges/EnergyChargesScreen';
import {EnergySavingTipsScreen} from '../screens/shared/energy-saving-tips/EnergySavingTipsScreen';
import {SafetyGuidelinesScreen} from '../screens/shared/safety-guidelines/SafetyGuidelinesScreen';
import {WebScreen} from '../screens/shared/web-screen/WebScreen';
import {PowerConsumptionCalculatorScreen} from '../screens/shared/power-consumption-calculator/PowerConsumptionCalculatorScreen';
import {FrequentlyAskedQuestionsScreen} from '../screens/shared/frequently-asked-questions/FrequentlyAskedQuestionsScreen';
import {ProjectSchemesScreen} from '../screens/shared/project-schemes/ProjectSchemesScreen';
import {PayScreen} from '../screens/shared/pay/PayScreen';
import {TransactionDetailsScreen} from '../screens/shared/transaction-details/TransactionDetailsScreen';
import {PDFViewScreen} from '../screens/shared/pdf-view-screen/PDFViewScreen';
import {ContactListScreen} from '../screens/shared/contact-list/ContactListScreen';
import {ServiceRequestScreen} from '../screens/shared/service-request/ServiceRequestScreen';
import {MESCOMOfficeScreen} from '../screens/shared/mescom-office/MESCOMOfficeScreen';
import {ShareScreen} from '../business/components/share/ShareComponent';
import {QuickPayScreen} from '../screens/unauth/pay/QuickPayScreen';
import {HelpLineScreen} from '../business/components/help-line/HelpLineComponent';
import {ServicesScreen} from '../screens/unauth/services/ServicesScreen';
import {CaptureImageScreen} from '../screens/shared/capture-image/CaptureImageScreen';

//#region UnAuth routes
const unAuthBottomTab = createBottomTabNavigator();

export function UnAuthBottomTabNavigator() {
  const option = getTabBarOptions();
  return (
    <unAuthBottomTab.Navigator
      initialRouteName="Register"
      screenOptions={{...option, headerShown: false}}>
      <unAuthBottomTab.Screen
        name={'Register'}
        component={RegisterAgreementScreenNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(navigation, route, 'login', 'Entypo', 1)
        }
      />
      <unAuthBottomTab.Screen
        name="Locate"
        component={LocateNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'map-marker',
            'FontAwesome',
            0,
          )
        }
      />
      <unAuthBottomTab.Screen
        name="Pay"
        component={PayNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'rupee',
            'MaterialCommunityIcons',
            0,
            true,
          )
        }
      />
      <unAuthBottomTab.Screen
        name="Refer Friend"
        component={ShareNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(
            navigation,
            route,
            'user-friends',
            'FontAwesome5',
            0,
          )
        }
      />
      <unAuthBottomTab.Screen
        name="More"
        component={ServicesNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(navigation, route, 'list', 'Foundation', 0)
        }
      />
      <unAuthBottomTab.Screen
        name="Dial 1912"
        component={HelpLineNavigator}
        options={({navigation, route}: any) =>
          getTabBarScreenOptions(navigation, route, 'call', 'MaterialIcons', 0)
        }
      />
      <unAuthBottomTab.Screen
        name="Services"
        component={ServicesNavigator}
        options={({navigation, route}) =>
          getTabBarScreenOptions(navigation, route, 'list', 'Foundation', 0)
        }
      />
    </unAuthBottomTab.Navigator>
  );
}

const unAuthStack = createNativeStackNavigator();

export function UnAuthNavigator() {
  return (
    <unAuthStack.Navigator screenOptions={{headerShown: false}}>
      <unAuthStack.Screen
        name="RegisterNavigator"
        component={RegisterNavigator}
      />
    </unAuthStack.Navigator>
  );
}

const RegisterAgreementScreenStack = createNativeStackNavigator();

function RegisterAgreementScreenNavigator() {
  return (
    <RegisterAgreementScreenStack.Navigator>
      <RegisterAgreementScreenStack.Screen
        name="RegisterAgreementScreen"
        component={RegisterAgreementScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false)
        }
      />
    </RegisterAgreementScreenStack.Navigator>
  );
}

const RegisterStack = createNativeStackNavigator();

function RegisterNavigator() {
  return (
    <RegisterStack.Navigator>
      <RegisterStack.Screen
        name="RegisterScreen"
        component={RegisterScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false)
        }
      />
      <RegisterStack.Screen
        name="OTPScreen"
        component={OTPScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, false)
        }
      />
    </RegisterStack.Navigator>
  );
}

const LocateStack = createNativeStackNavigator();

function LocateNavigator() {
  return (
    <LocateStack.Navigator>
      <LocateStack.Screen
        name="LocatorScreen"
        component={MESCOMOfficeScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            'Locate Our Office',
            undefined,
            true,
            18,
          )
        }
      />
    </LocateStack.Navigator>
  );
}

const PayStack = createNativeStackNavigator();

export function PayNavigator() {
  return (
    <PayStack.Navigator initialRouteName="PayRequestScreen">
      <PayStack.Screen
        name="PayRequestScreen"
        component={QuickPayScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, 'Pay', undefined, true)
        }
      />
    </PayStack.Navigator>
  );
}

const ShareStack = createNativeStackNavigator();

export function ShareNavigator() {
  return (
    <ShareStack.Navigator initialRouteName="ShareScreen">
      <ShareStack.Screen
        name="ShareScreen"
        component={ShareScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, 'Share', undefined, true)
        }
      />
    </ShareStack.Navigator>
  );
}

const sharedStack = createNativeStackNavigator();

export function SharedNavigator() {
  return (
    <sharedStack.Navigator>
      <sharedStack.Screen
        name="PayScreen"
        component={PayScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Bill.Pay'))
        }
      />

      <sharedStack.Screen
        name="TransactionDetailsScreen"
        component={TransactionDetailsScreen}
        options={TransactionDetailsScreen.navigationOptions as any}
      />

      <sharedStack.Screen
        name="MESCOMOfficeScreen"
        component={MESCOMOfficeScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('MESCOM_Offices_Screen.MESCOM Offices'),
          )
        }
      />
      <sharedStack.Screen
        name="QuickPayScreen"
        component={QuickPayScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Quick Pay'))
        }
      />
      <sharedStack.Screen
        name="ShareScreen"
        component={ShareScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, 'Refer Friend')
        }
      />
      <sharedStack.Screen
        name="FrequentlyAskedQuestionsScreen"
        component={FrequentlyAskedQuestionsScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('FAQs'))
        }
      />
      <sharedStack.Screen
        name="PowerConsumptionCalculatorScreen"
        component={PowerConsumptionCalculatorScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Power Consumption Calculator'),
          )
        }
      />
      <sharedStack.Screen
        name="WebScreen"
        component={WebScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />
      <sharedStack.Screen
        name="TariffScreen"
        component={TariffScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, Geti18Name('Tariff'))
        }
      />
      <sharedStack.Screen
        name="EnergyChargesScreen"
        component={EnergyChargesScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Energy Charges Calculator'),
          )
        }
      />

      <sharedStack.Screen
        name="SafetyGuidelinesScreen"
        component={SafetyGuidelinesScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Safety Guidelines'),
          )
        }
      />
      <sharedStack.Screen
        name="EnergySavingTipsScreen"
        component={EnergySavingTipsScreen}
        options={({navigation, route}) =>
          GetStackOptions(
            navigation,
            route,
            true,
            Geti18Name('Energy Saving Tips'),
          )
        }
      />

      <sharedStack.Screen
        name="PDFViewScreen"
        component={PDFViewScreen}
        options={PDFViewScreen.navigationOptions as any}
      />

      <sharedStack.Screen
        name="CaptureImageScreen"
        component={CaptureImageScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />
      <sharedStack.Screen
        name="ProjectSchemesScreen"
        component={ProjectSchemesScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />
      <sharedStack.Screen
        name="ServiceRequestScreen"
        component={ServiceRequestScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />

      <sharedStack.Screen
        name="ContactListScreen"
        component={ContactListScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, (route.params as any)?.name || '')
        }
      />
    </sharedStack.Navigator>
  );
}

const ServicesStack = createNativeStackNavigator();
const HelpLineStack = createNativeStackNavigator();

function HelpLineNavigator() {
  return (
    <HelpLineStack.Navigator initialRouteName="HelpLineScreen">
      <HelpLineStack.Screen
        name="HelpLineScreen"
        component={HelpLineScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, 'Dial 1912', undefined, true)
        }
      />
    </HelpLineStack.Navigator>
  );
}

function ServicesNavigator() {
  return (
    <ServicesStack.Navigator>
      <ServicesStack.Screen
        name="ServicesScreen"
        component={ServicesScreen}
        options={({navigation, route}) =>
          GetStackOptions(navigation, route, true, 'Service', undefined, true)
        }
      />
    </ServicesStack.Navigator>
  );
}

//#endregion
