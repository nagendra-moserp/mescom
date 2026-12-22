import React from 'react';
import {Styles} from './EmployeeProfileScreenStyle';
import UserContext from '../../../../../../context/UserContext';
import {Linking, Platform, Image, Alert, FlatList} from 'react-native';
import {GetEmployeeStackOptions} from '../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../navigation/NavigationUtilityFunctions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../../core/components/base-screen/BaseScreenComponent';
import {DataService} from '../../../../../../business/api/DataService';

import {
  Contact,
  LanguageList,
} from '../../../../../../core/constants/AppConstants';
import {
  Icon,
  Picker,
  Text,
  TouchableOpacity,
  View,
} from '../../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {AppImages} from '../../../../../../assets/images/AppImages';
import {Modal} from '../../../../../../core/components/modal/ModalComponent';
import {BaseStyle} from '../../../../../../core/theme/BaseStyle';
import {Geti18Name, UpdateLanguage} from '../../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  employeeData?: any;
  languageSelectionModalVisible?: boolean;
  userLanguage?: 'en' | 'kan';
  userLanguages?: Array<any>;
}
export class EmployeeProfileScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  private dataService: DataService;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('Pending Disconnections'),
    ),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {
      userLanguages: LanguageList,
      languageSelectionModalVisible: false,
    });
    this.dataService = new DataService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getEmployeeData();
  }

  protected setupData(): void {
    const {userLanguage} = this.context.user;
    this.updateStateData({userLanguage});
    super.setupData();
  }

  private optionList = [
    {
      name: 'Consumer Dashboard',
      description: 'Switch to Consumer Dashboard',
      icon: (
        <Icon type="FontAwesome" name={'dashboard'} style={Styles.optionIcon} />
      ),
    },
    {
      name: 'App Support',
      description: 'Drop us your query',
      icon: (
        <Icon
          type="Entypo"
          name={'mail-with-circle'}
          style={Styles.optionIcon}
        />
      ),
      mail: true,
    },
    {
      name: 'Facebook',
      description: 'Follow us here',
      icon: (
        <Icon
          type="Entypo"
          name={'facebook-with-circle'}
          style={Styles.optionIcon}
        />
      ),
      url: Contact.facebook,
    },

    {
      name: 'Twitter',
      description: 'Follow us here',
      icon: (
        <Icon
          type="Entypo"
          name={'twitter-with-circle'}
          style={Styles.optionIcon}
        />
      ),
      url: Contact.twitter,
    },
    {
      name: 'Youtube',
      description: 'Follow us here',
      icon: (
        <Icon
          type="Entypo"
          name={'youtube-with-circle'}
          style={Styles.optionIcon}
        />
      ),
      url: Contact.youtube,
    },
  ];

  protected setComponentData(): void {
    if (this.context.user) {
      UpdateLanguage(this.context.user.userLanguage as any);
    }
  }

  renderScreen(): React.ReactNode {
    let employeeData = this.context.user?.employeeData || {};
    const displayEmployee = this.state.data.employeeData || employeeData;
    const marginTop = Platform.OS == 'ios' ? '-14%' : 0;

    return (
      <View style={[Styles.container, {marginTop}]}>
        {this.renderLanguageOptionPopup()}

        <View style={[Styles.profileContainer]}>
          <View style={Styles.profileImageContainer}>
            <TouchableOpacity
              style={Styles.profileImage}
              onPress={() => this.props.navigation.goBack()}>
              <Icon
                type="MaterialIcons"
                name="arrow-back"
                color={ColorTheme.WHITE}
                size={30}
              />
            </TouchableOpacity>
          </View>
          <View style={Styles.profileDataContainer}>
            <View
              style={{
                justifyContent: 'flex-end',
              }}>
              <Text
                style={{
                  fontSize: 20,
                  color: ColorTheme.WHITE,
                }}>
                {displayEmployee?.EmployeeName ||
                  this.context.user?.CustomerData?.name ||
                  'Employee'}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  color: ColorTheme.WHITE,
                }}>
                {employeeData?.OfficeName || displayEmployee?.OfficeName || ''}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  color: ColorTheme.WHITE,
                }}>
                {employeeData?.desgname || displayEmployee?.desgname || ''}
              </Text>
            </View>
            <View
              style={{
                justifyContent: 'center',
                marginTop: 20,
              }}>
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
                size={18}
              />
            </TouchableOpacity>
          </View>
        </View>
        <View style={Styles.profileOptionsContainer}>
          <FlatList
            data={this.optionList}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({item}) => (
              <TouchableOpacity
                style={Styles.profileOptions}
                onPress={() =>
                  this.onEmployeeProfileNavigator(
                    item.url as string,
                    item.mail as boolean,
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

  private onEditProfile(): void {
    this.navigateTo('AuthStack', {
      screen: 'EmployeeNavigator',
      params: {
        screen: 'EditEmployeeProfileScreen',
        params: {
          name:
            this.state.data.employeeData?.EmployeeName ||
            this.context.user?.employeeData?.EmployeeName ||
            '',
        },
      },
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

      this.navigateTo('EmployeeDashboardScreen');
      Alert.alert(Geti18Name('Note'), Geti18Name('LanguageChangeNote'));
    });
  }

  private onLogout(): void {
    AsyncStorage.clear().then(() => {
      this.context.setUser(null as any);
      this.navigateTo('UnAuth', null, true);
    });
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }

  private onEmployeeProfileNavigator(url?: string, mail?: boolean): void {
    if (url) {
      Linking.openURL(url).then(() => {});
      return;
    } else if (mail) {
      this.getSupportEmail();
      return;
    } else {
      this.navigateTo('Auth', null, true);
    }
  }

  private getEmployeeData() {
    const phone = this.context.user?.CustomerData?.phoneno;
    if (!phone) {
      return Promise.resolve();
    }
    return this.dataService
      .getEmployeeData(phone)
      .then((response: any) => {
        if (response && !response.error) {
          this.updateStateData({
            employeeData: response,
          });
        }
      })
      .catch(() => Promise.resolve());
  }

  private getSupportEmail() {
    return this.dataService
      .getSupportEmail()
      .then((response: any) => {
        if (response && !response.error && response.data?.[0]?.email) {
          const emp = this.state.data.employeeData || {};
          const body = `Mobile Number: ${this.context.user?.CustomerData?.phoneno || ''}\nEmployee Name: ${emp.EmployeeName || ''}\nEmployee Designation: ${emp.desgname || ''}`;
          const mailTemp =
            `mailto:${response.data[0].email}?subject=Support required for Nanna MESCOM&body=` +
            body;
          Linking.openURL(mailTemp).then(() => {});
        } else {
          Alert.alert(
            Geti18Name('Note'),
            response?.message || 'Unable to load support email.',
          );
        }
      })
      .catch(() => {
        Alert.alert(Geti18Name('Note'), 'Unable to load support email.');
      });
  }
}
