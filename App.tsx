/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * Generated with the TypeScript template
 * https://github.com/react-native-community/react-native-template-typescript
 *
 * @format
 */

import React, {useEffect} from 'react';
import {
  Alert,
  Linking,
  Platform,
  StatusBar,
  useColorScheme,
} from 'react-native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import JailMonkey from 'jail-monkey';

import AppContext from './src/context/AppContext';
import {UserContextProvider} from './src/context/UserContext';
import useCachedResources from './src/core/hooks/useCachedResources';
import {UpdateLanguage} from './src/i18n/i18n';
import VersionCheck from 'react-native-version-check';
import Navigation, {navigateFromApp, navigationRef} from './src/navigation';
import messaging from '@react-native-firebase/messaging';
import RNExitApp from 'react-native-exit-app';
import {Contact} from './src/core/constants/AppConstants';

const App = () => {
  const isLoadingComplete = useCachedResources().isLoadingComplete;
  const user: any = useCachedResources().user;
  const colorScheme = useColorScheme();
  useEffect(() => {
    rootedDeviceCheck();
    if (!__DEV__) {
      versionCheck();
    }
  }, []);

  async function versionCheck() {
    VersionCheck.needUpdate().then(res => {
      // console.log('res', res);
      // Alert.alert(
      //   'version ' +
      //     res?.isNeeded +
      //     '-' +
      //     res?.currentVersion +
      //     '-' +
      //     res?.latestVersion,
      // );

      // if (true) {
      if (res.isNeeded) {
        Alert.alert(
          'New Update',
          'New version of the app is available. Please update.',
          [
            {
              text: 'Update',
              onPress: () => {
                VersionCheck.getStoreUrl(
                  Platform.OS == 'ios'
                    ? {
                        appID: '1608686007',
                      }
                    : {},
                ) // Automatically choose profer provider using `Platform.select` by device platform.
                  .then(getStoreUrl => {
                    // Alert.alert(getStoreUrl);
                    // console.log('getStoreUrl', getStoreUrl); // 0.1.2

                    getStoreUrl =
                      Platform.OS == 'ios'
                        ? Contact.iosAppLink
                        : Contact.androidAppLink;
                    Linking.openURL(getStoreUrl).then(() => {
                      RNExitApp.exitApp();
                    }); // open store if update is needed.
                  });
              },
            },
          ],
        );
      }
    });
  }

  function rootedDeviceCheck() {
    if (JailMonkey.isJailBroken()) {
      // Alternative behaviour for jail-broken/rooted devices.
      Alert.alert(
        'Rooted Device Error',
        'App is limited to run non rooted device.',
        [
          {
            text: 'Ok',
            onPress: () => {
              RNExitApp.exitApp();
            },
          },
        ],
      );
    }
  }

  // function registerNotification() {
  //   Notifications.registerRemoteNotifications();

  //   Notifications.events().registerNotificationReceivedForeground(
  //     (notification: Notification, completion) => {
  //       console.log(
  //         `Notification received in foreground: ${notification.title} : ${notification.body}`,
  //       );
  //       completion({alert: false, sound: false, badge: false});
  //     },
  //   );

  //   Notifications.events().registerRemoteNotificationsRegistered(
  //     (response: Registered) => {
  //       console.log('deviceToken', response.deviceToken);
  //     },
  //   );

  //   Notifications.events().registerNotificationOpened(
  //     (notification: Notification, completion) => {
  //       console.log(`Notification opened: ${notification.payload}`);
  //       completion();
  //     },
  //   );
  // }
  async function registerNotification() {
    messaging().onNotificationOpenedApp(remoteMessage => {
      // console.log(
      //     'Notification caused app to open from background state:',
      //     remoteMessage.notification
      // );
      showAlert(remoteMessage.notification);
    });

    messaging().onMessage(async remoteMessage => {
      // console.log('A new FCM message arrived!', remoteMessage.notification);
      showAlert(remoteMessage.notification);
    });
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      // console.log(
      //     'Message handled in the background!',
      //     remoteMessage.notification
      // );
      showAlert(remoteMessage.notification);
    });
  }

  function showAlert(notification: any) {
    const {title, body} = notification;
    Alert.alert(
      title,
      body,
      [
        {
          text: 'View',
          onPress: () => {
            navigateFromApp('AuthStack', {
              screen: 'NotificationListScreen',
            });
          },
        },
        {
          text: 'Cancel',
        },
      ],
      {cancelable: false},
    );
  }

  if (!isLoadingComplete) {
    // return <AuthLoadingScreen />
    return null;
  } else {
    if (user) {
      UpdateLanguage(user.userLanguage);
      if (!user.token) {
        registerNotification();
      }
    }

    return (
      <SafeAreaProvider>
        <AppContext.Provider value={{user: user}}>
          <UserContextProvider
            value={user}
            onSessionTimeout={() => {
              (navigationRef as any).current?.reset({
                index: 0,
                routes: [{name: 'UnAuth'}],
              });
            }}>
            <Navigation colorScheme={colorScheme} />
            <StatusBar />
          </UserContextProvider>
        </AppContext.Provider>
      </SafeAreaProvider>
    );
  }
};

export default App;
