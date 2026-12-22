import React from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';
import {Styles} from './MyInfoScreenStyle';
import UserContext, {
  isStaffOrFieldUser,
  resolveRoleCode,
} from '../../../context/UserContext';
import {Platform, Image, Alert, FlatList} from 'react-native';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {LanguageList} from '../../../core/constants/AppConstants';
import {
  Icon,
  Picker,
  Text,
  TouchableOpacity,
  View,
} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {AppImages} from '../../../assets/images/AppImages';
import {Modal} from '../../../core/components/modal/ModalComponent';
import {BaseStyle} from '../../../core/theme/BaseStyle';

import packageJson from '../../../../package.json';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {UpdateLanguage, Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  languageSelectionModalVisible?: boolean;
  userLanguage?: 'en' | 'kan';
  userLanguages?: Array<any>;
}
export class MyInfoScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  constructor(props: any) {
    super(props, {
      userLanguages: LanguageList,
      languageSelectionModalVisible: false,
    });
  }

  protected setupData(): void {
    const {userLanguage} = this.context.user;
    this.updateStateData({userLanguage});
    super.setupData();
  }

  private optionList = [
    {
      name: 'Past Payments',
      description: 'View Past Payments',
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name={'receipt'}
          style={Styles.optionIcon}
        />
      ),
      navigator: 'MyInfoNavigator',
      screen: 'PastPaymentScreen',
    },
    {
      name: 'Past Group Payments',
      description: 'View Past Group Payments',
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name={'receipt'}
          style={Styles.optionIcon}
        />
      ),
      navigator: 'MyInfoNavigator',
      screen: 'PastGroupPaymentScreen',
    },
    {
      name: 'Past Bills',
      description: 'View Past Bills',
      icon: (
        <Icon type="FontAwesome5" name={'file-alt'} style={Styles.optionIcon} />
      ),
      navigator: 'MyInfoNavigator',
      screen: 'PastBillsScreen',
    },

    {
      name: 'Past Meter Reading List',
      description: 'View Past Meter Reading',
      icon: (
        <Icon
          type="Ionicons"
          name={'ios-speedometer'}
          style={Styles.optionIcon}
        />
      ),
      navigator: 'MyInfoNavigator',
      screen: 'PastMeterReadingListScreen',
    },
    {
      name: 'Dashboard',
      description: 'Dashboard',
      icon: (
        <Icon type="FontAwesome" name={'dashboard'} style={Styles.optionIcon} />
      ),
      navigator: 'MyInfoNavigator',
      screen: 'DashboardScreen',
    },
    {
      name: 'Sub-division',
      description: 'Sub-division',
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="office-building"
          style={Styles.optionIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'MESCOMOfficeScreen',
      params: {
        mySubDivision: true,
      },
    },
    {
      name: 'Feedback',
      description: 'Write to us',
      icon: (
        <Icon
          type="MaterialIcons"
          name={'feedback'}
          style={Styles.optionIcon}
        />
      ),
      navigator: 'MoreNavigator',
      screen: 'FeedbackScreen',
    },
    {
      name: 'Surveys',
      description: 'Submit Surveys',
      icon: (
        <Icon type="FontAwesome5" name={'vote-yea'} style={Styles.optionIcon} />
      ),
      navigator: 'MoreNavigator',
      screen: 'SurveyListScreen',
    },
    // {
    //     name: 'Receipts',
    //     description: 'Past Receipts',
    //     icon: (
    //         <Icon
    //             type="MaterialCommunityIcons"
    //             name={'receipt'}
    //             style={Styles.optionIcon}
    //         />
    //     ),
    // },
    {
      name: 'Employee Dashboard',
      description: 'Employee Options',
      icon: (
        <Icon
          type="MaterialIcons"
          name={'dashboard'}
          style={Styles.optionIcon}
        />
      ),
      navigator: 'EmployeeBottomTabNavigator',
      screen: 'Profile',
      employee: true,
    },
  ];

  protected setComponentData(): void {
    this.addBaseMargin = true;
    if (this.context.user) {
      UpdateLanguage(this.context.user.userLanguage as any);
    }
  }

  renderScreen(): React.ReactNode {
    const employee = this.context.user
      ? isStaffOrFieldUser(this.context.user)
      : false;
    const isPowerman =
      this.context.user && resolveRoleCode(this.context.user) === 'POWERMAN';
    const marginTop = Platform.OS == 'ios' ? '-14%' : 0;

    return (
      <View style={[Styles.container, {marginTop}]}>
        {this.renderLanguageOptionPopup()}
        <View
          style={[
            Styles.profileContainer,
            // { backgroundColor: ColorTheme2(!!this.context.user).BLUE }
          ]}>
          <View style={Styles.profileImageContainer}>
            <View style={Styles.profileImage}>
              <Icon
                type="MaterialIcons"
                name="person"
                color={ColorTheme.GRAY_DARK}
                size={30}
              />
            </View>
            <Text style={{color: ColorTheme.WHITE, paddingTop: 10}}>
              {/* V - {VersionCheck.getCurrentVersion()} */}V -{' '}
              {packageJson.version}
            </Text>
          </View>
          <View style={Styles.profileDataContainer}>
            <View style={{flex: 1.2, justifyContent: 'flex-end'}}>
              <Text
                style={{
                  fontSize: 15,
                  color: ColorTheme.WHITE,
                }}>
                {this.context.user?.CustomerData.name || 'Hello, User'}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  color: ColorTheme.WHITE,
                }}>
                {this.context.user?.CustomerData.phoneno}
              </Text>
            </View>
            <View style={{flex: 1, justifyContent: 'center'}}>
              <TouchableOpacity
                style={Styles.logoutButton}
                onPress={() => this.onLogout()}>
                <Text
                  style={{
                    color: ColorTheme.WHITE,
                    fontSize: 16,
                    textDecorationLine: 'underline',
                  }}>
                  {Geti18Name('Logout')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={Styles.profileDataEditContainer}>
            <TouchableOpacity
              onPress={() =>
                this.updateStateData({
                  languageSelectionModalVisible: true,
                })
              }>
              <Image
                source={AppImages.switch_language}
                style={{height: 35, width: 35}}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => this.onEditProfile()}>
              <Icon
                type="AntDesign"
                name="edit"
                color={ColorTheme.WHITE}
                size={22}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={Styles.profileOptionsContainer}>
          <FlatList
            data={this.optionList.filter(item => {
              return employee ? true : !item.employee;
            })}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({item}) => (
              <TouchableOpacity
                style={Styles.profileOptions}
                onPress={() =>
                  this.onMyInfoNavigator(
                    item.stack as string,
                    item.employee && isPowerman
                      ? 'PowermanBottomTabNavigator'
                      : (item.navigator as string),
                    item.employee && isPowerman
                      ? 'PowermanHome'
                      : (item.screen as string),
                    item.params as any,
                  )
                }>
                <View style={Styles.profileOptionsIcons}>{item.icon}</View>
                <View style={Styles.profileOptionsData}>
                  <Text style={Styles.profileOptionsHeader}>
                    {Geti18Name(item.name)}
                  </Text>
                  <Text style={Styles.optionDescription}>
                    {Geti18Name(item.description)}
                  </Text>
                </View>
                <View style={Styles.profileOptionsNavigator}>
                  <Icon
                    type="FontAwesome"
                    name={'angle-right'}
                    style={Styles.optionIcon}
                  />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    );
  }

  private renderLanguageOptionPopup(): React.ReactNode {
    return (
      <Modal
        visible={this.state.data.languageSelectionModalVisible}
        callback={() => {
          this.updateStateData({
            languageSelectionModalVisible: false,
          });
        }}>
        <View style={{flex: 1}}>
          <View
            style={{
              // justifyContent: 'center',
              alignItems: 'center',
              // width: '90%',
              borderRadius: 6,
              paddingHorizontal: 20,
              paddingTop: 20,
              flexGrow: 1,
            }}>
            <Picker
              addEmptyOption={false}
              labelText={Geti18Name('Language')}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.userLanguage}
              options={this.state.data.userLanguages as any}
              onValueChange={(userLanguage: any) => {
                this.updateStateData({
                  userLanguage: userLanguage as any,
                });
              }}
            />
          </View>
          <View
            style={{
              height: 40,
              marginBottom: 30,
              paddingHorizontal: 10,
            }}>
            <TouchableOpacity
              style={{
                backgroundColor: ColorTheme.BLUE,
                width: '100%',
                height: 40,
                ...BaseStyle.BaseCenterAlignment,
                borderRadius: 6,
                alignSelf: 'flex-end',
              }}
              onPress={() => this.onSetLanguage()}>
              <Text
                style={{
                  color: ColorTheme.WHITE,
                  fontSize: 20,
                }}>
                {Geti18Name('Save')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  private onLogout(): void {
    AsyncStorage.clear().then(() => {
      this.context.setUser(null as any);
      this.navigateTo('UnAuth', null, true);
    });
  }

  private onSetLanguage(): void {
    const {userLanguage} = this.state.data;
    const user = {
      ...this.context.user,
      userLanguage,
    };
    this.context.setUser(user);
    this.setToken(user).then(() => {
      this.updateStateData({languageSelectionModalVisible: false});
      UpdateLanguage(userLanguage as any);
      this.navigateTo('HomeScreen');
      Alert.alert(Geti18Name('Note'), Geti18Name('LanguageChangeNote'));

      // this.props.navigation.push('MyInfoScreen');
    });
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }

  private onEditProfile(): void {
    this.navigateTo('AuthStack', {
      screen: 'ProfileNavigator',
      params: {
        screen: 'EditProfileScreen',
      },
    });
  }

  private onMyInfoNavigator(
    stack: string,
    navigator: string,
    screen: string,
    params: any,
  ): void {
    // if (!navigator || !screen) {
    //     return;
    // }
    this.navigateTo(stack ? stack : 'AuthStack', {
      screen: navigator,
      params: {
        screen,
        ...params,
      },
    });
  }
}
