import React, {Component} from 'react';

import UserContext from '../../../context/UserContext';

import {Alert} from 'react-native';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseComponent} from '../../../core/components/base-screen/BaseComponent';
import {NotificationService} from '../../api/NotificationService';
import {Icon, Text, TouchableOpacity, View} from '../../../core/theme/Themed';
import {Styles} from './AuthHeaderComponentScreenStyle';
import {ColorTheme} from '../../../core/theme/Colors';
import {Geti18Name} from '../../../i18n/i18n';
import RNExitApp from 'react-native-exit-app';

interface Notification {
  title: string;
}
interface screenDataModel extends ScreenDataModel {
  unreadCount: number;
  notifications?: Array<Notification>;
}

export class AuthHeaderComponentScreen extends BaseComponent<screenDataModel> {
  private notificationService: NotificationService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {
      unreadCount: 0,
    });
    this.notificationService = new NotificationService();
  }

  protected loadData(): Promise<any> {
    this.setState({screenLoading: true});

    const {CustomerData, defaultAccountNumber} = this.context.user || {};
    if (!CustomerData?.phoneno) {
      return Promise.resolve();
    }
    return this.notificationService
      .getUserNotifications(CustomerData.phoneno, defaultAccountNumber || '')
      .then((response: any) => {
        this.updateStateData({
          unreadCount: 0,
        });

        if (response && response.Notifications && response.Notifications.length) {
          const unreadCount = response.Notifications.filter(
            (item: any) => !item.isread,
          ).length;
          this.updateStateData({
            notifications: response.Notifications,
            unreadCount,
          });
        }
      })
      .catch(() => {});
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={{flex: 1, alignItems: 'center'}}>
        <View style={Styles.headerContainer}>
          <TouchableOpacity
            style={Styles.headerIcon}
            onPress={() => this.onNavigateToNotifications()}>
            <Icon
              type="Ionicons"
              name="ios-notifications-outline"
              style={{color: ColorTheme.WHITE}}
              size={30}
            />
            {this.state.data.unreadCount > 0 && (
              <View style={Styles.notificationCountContainer}>
                <Text
                  style={{
                    color: ColorTheme.BLUE,
                    fontSize: 10,
                  }}>
                  {this.state.data.unreadCount}
                </Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={[Styles.headerIcon, {marginRight: 5}]}
            onPress={() => this.onNavigateToProfile()}>
            <Icon
              type="MaterialIcons"
              name="person"
              style={{color: ColorTheme.WHITE}}
              size={30}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={[Styles.headerIcon, {marginRight: 5}]}
            onPress={() => {
              Alert.alert(Geti18Name('ExitApp'), Geti18Name('ExitAppNote'), [
                {
                  text: Geti18Name('Cancel'),
                  onPress: () => {},
                },
                {
                  text: Geti18Name('Exit'),
                  onPress: () => {
                    RNExitApp.exitApp();
                  },
                },
              ]);
            }}>
            <Icon
              type="Ionicons"
              name="ios-exit"
              style={{color: ColorTheme.WHITE}}
              size={30}
            />
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  private onNavigateToNotifications() {
    this.props.navigation.navigate('AuthStack', {
      screen: 'NotificationListScreen',
      params: {
        notifications: this.state.data.notifications,
      },
    });
  }

  private onNavigateToProfile() {
    this.props.navigation.navigate('AuthStack', {
      screen: 'ProfileNavigator',
      params: {
        screen: 'ProfileScreen',
      },
    });
  }
}
