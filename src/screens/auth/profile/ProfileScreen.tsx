import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {Styles} from './ProfileScreenStyle';
import UserContext from '../../../context/UserContext';
import {GetStackOptions} from '../../../navigation/NavigationUtilityFunctions';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {ProfileService} from '../../../business/api/ProfileService';
import {Icon, Text, TouchableOpacity, View} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {ScrollView} from 'react-native';
import {GetDateDisplayValue} from '../../../core/utility/Utilities';
import {Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {}
export class ProfileScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  private profileService: ProfileService;
  private profileData: any;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetStackOptions(navigation, route, true, Geti18Name('Profile')),
    headerRight: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('EditProfileScreen', {
              update: true,
            })
          }>
          <Text style={{color: ColorTheme.WHITE, paddingRight: 15}} type="L">
            {Geti18Name('Edit')}
          </Text>
        </TouchableOpacity>
      </View>
    ),
  });

  constructor(props: any) {
    super(props, {});
    this.profileService = new ProfileService();
  }

  protected loadData(): Promise<any> {
    return this.getProfile();
  }

  renderScreen(): React.ReactNode {
    return (
      <ScrollView style={Styles.container}>
        <View style={Styles.profileContainer}>
          <View style={Styles.profileImageContainer}>
            <View style={Styles.profileImage}>
              <Icon
                type="MaterialIcons"
                name="person"
                color={ColorTheme.GRAY_DARK}
                size={30}
              />
            </View>
          </View>
          <View style={Styles.profileDataContainer}>
            <Text type={'H'}>{this.profileData.name || 'User'}</Text>
            <Text type={'T'}>{this.profileData.mobileno}</Text>
          </View>
        </View>
        <View style={Styles.profileInfoContainer}>
          <View style={Styles.profileInfo}>
            <Text style={Styles.profileOptionsHeader}>
              {Geti18Name('Profile_Screen.Gender')}
            </Text>
            <Text>{this.profileData.gender || 'NA'}</Text>
          </View>
          <View style={Styles.profileInfo}>
            <Text style={Styles.profileOptionsHeader}>
              {Geti18Name('Profile_Screen.Email')}
            </Text>
            <Text>{this.profileData.emailid || 'NA'}</Text>
          </View>
          <View style={Styles.profileInfo}>
            <View style={Styles.profileOptionsData}>
              <Text style={Styles.profileOptionsHeader}>
                {Geti18Name('Profile_Screen.DOB')}
              </Text>
              <Text>
                {GetDateDisplayValue(new Date(this.profileData.dob)) || 'NA'}
              </Text>
            </View>
          </View>
          <View style={Styles.profileInfo}>
            <Text style={Styles.profileOptionsHeader}>
              {Geti18Name('Profile_Screen.Address')}
            </Text>
            <Text>{this.profileData.address || 'NA'}</Text>
          </View>
          {/* <View style={Styles.profileInfo}>
            <Text style={Styles.profileOptionsHeader}>
              {Geti18Name('Profile_Screen.Aadhar')}
            </Text>
            <Text>{this.profileData.aadhar || 'NA'}</Text>
          </View>
          <View style={Styles.profileInfo}>
            <Text style={Styles.profileOptionsHeader}>
              {Geti18Name('Profile_Screen.Family ID')}
            </Text>
            <Text>{this.profileData.familyid || 'NA'}</Text>
          </View> */}
          <TouchableOpacity
            style={Styles.profileInfo}
            onPress={() => this.onLogout()}>
            <Text
              style={[
                Styles.profileOptionsHeader,
                {textDecorationLine: 'underline'},
              ]}>
              {Geti18Name('Logout')}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  private getProfile() {
    return this.profileService
      .getProfileByMob({
        mobileno: this.context.user.CustomerData.phoneno,
      })
      .then((response: any) => {
        // console.log('getProfileByMob', response);
        this.profileData = {};
        if (response && !response.error && response.profileinfo) {
          this.profileData = response.profileinfo[0];
        }
      });
  }

  private onLogout(): void {
    AsyncStorage.clear().then(() => {
      this.navigateTo('UnAuth', null, true);
    });
  }
}
