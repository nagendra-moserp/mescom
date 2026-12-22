import React, {Component} from 'react';
import {Alert} from 'react-native';
import RNExitApp from 'react-native-exit-app';

import UserContext from '../../../context/UserContext';
import {BaseComponent} from '../../../core/components/base-screen/BaseComponent';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../core/theme/Colors';
import {Icon, TouchableOpacity, View} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';
import {Styles} from './EmployeeAuthHeaderComponentScreenStyle';

interface Notification {
  title: string;
}
interface screenDataModel extends ScreenDataModel {}

export class EmployeeAuthHeaderComponentScreen extends BaseComponent<screenDataModel> {
  static contextType = UserContext;

  constructor(props: any) {
    super(props, {});
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={{flex: 1, alignItems: 'center'}}>
        <View style={Styles.headerContainer}>
          <TouchableOpacity
            style={[Styles.headerIcon, {marginRight: 10}]}
            onPress={() => this.onNavigateToEmployeeInfo()}>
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

  private onNavigateToEmployeeInfo() {
    this.props.navigation.navigate('AuthStack', {
      screen: 'EmployeeNavigator',
      params: {
        screen: 'EmployeeProfileScreen',
      },
    });
  }
}
