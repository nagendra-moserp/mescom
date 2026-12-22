import React from 'react';
import {Alert, Linking, Platform, SafeAreaView, ScrollView} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';

import UserContext, {hasActivityPermission} from '../../../../../context/UserContext';
import {Styles} from './EmployeeDashboardScreenStyle';
import {GetEmployeeBottomTabScreenHeaderStyle} from '../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../core/components/base-screen/BaseScreenComponent';
import {DataService} from '../../../../../business/api/DataService';
import {
  ShadowView,
  Text,
  TouchableOpacity,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {Geti18Name} from '../../../../../i18n/i18n';
import FlatListSlider from '../../../../../core/theme/FlatListSlider';
import Layout from '../../../../../core/constants/Layout';
import {GetLabelAndValueByHierarchy} from '../../../../../core/utility/Utilities';
import {HeaderComponent} from '../../../../../business/components/header/header';
import RNExitApp from 'react-native-exit-app';
import {Contact, SHOW_PART_B_DASHBOARD_TILES} from '../../../../../core/constants/AppConstants';

interface Employee {
  roleid: number;
  StaffId: number;
  officetype: number;
  Entityid: number;
  DisconnectionList: Array<{
    count: number;
    amountdue: string;
  }>;

  ComplaintCount: Array<{
    count: number;
  }>;
  OutageCount: Array<{
    count: number;
  }>;
  FortyHPAndHTCount: Array<{
    type: string;
    count: number;
  }>;
  EmployeeName: string;
  desgname: string;
  OfficeName: string;
  RAPDRPCode: string;
  NONRAPDRPCode: string;
  PGRSCode: string;
}
interface screenDataModel extends ScreenDataModel {
  employeeData?: Employee;
  bannerImages?: [];
}
export class EmployeeDashboardScreen extends BaseScreenComponent<screenDataModel> {
  private dataService: DataService;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      route,
      Geti18Name('Employee Dashboard'),
      undefined,
      false,
    ),
    ...GetEmployeeBottomTabScreenHeaderStyle(navigation, route),
  });

  flatList: any;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {});
    this.isEmployee = true;
    this.dataService = new DataService();
  }

  protected loadData(): Promise<any> {
    this.getBannerImages();
    return this.getEmployeeData();
  }

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  protected renderScreen(): React.ReactNode {
    return (
      <React.Fragment>
        <HeaderComponent
          leftHeader={Geti18Name('Employee Dashboard')}
          navigation={this.props.navigation}></HeaderComponent>
        <SafeAreaView style={Styles.container}>
          <ScrollView contentContainerStyle={{paddingBottom: 24}}>
            {this.renderEmployeeDetails()}
            <View
              style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                paddingHorizontal: 5,
              }}>
              {this.renderComplaints()}
              {this.renderPendingInstallations()}
              {this.renderHTCounts()}
              {this.renderFortyHPCounts()}
              {this.renderLiveOutageCounts()}
              {this.renderPartBActions()}
            </View>
            {this.renderBanner()}
          </ScrollView>
        </SafeAreaView>
      </React.Fragment>
    );
  }

  private renderEmployeeDetails(): React.ReactNode {
    const {employeeData} = this.state.data;
    return (
      <View style={Styles.employeeInfoContainer}>
        <View>
          <Text type="H" style={{color: ColorTheme.WHITE}}>
            {employeeData?.EmployeeName}
          </Text>
        </View>
        <View>
          <Text type="T" style={{color: ColorTheme.WHITE}}>
            {employeeData?.OfficeName}
          </Text>
          <Text type="T" style={{color: ColorTheme.WHITE}}>
            {employeeData?.desgname}
          </Text>
        </View>
      </View>
    );
  }

  private renderComplaints(): React.ReactNode {
    const {employeeData} = this.state.data;
    let count = 0;

    if (
      employeeData &&
      employeeData.ComplaintCount?.length &&
      employeeData.ComplaintCount[0]
    ) {
      count = employeeData?.ComplaintCount[0].count;
    }

    return (
      <ShadowView style={Styles.employeeInfo}>
        <TouchableOpacity
          onPress={() => {
            if (count) {
              this.onComplaints();
            }
          }}
          style={Styles.dataTable}>
          <View style={Styles.dataTitle}>
            <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
              {Geti18Name('Complaints')}
            </Text>
          </View>
          <View style={Styles.dataText}>
            <Text type="T" style={Styles.labelText}>
              {Geti18Name('Open')}
            </Text>
            <Text type="T" style={Styles.labelValue}>
              {count}
            </Text>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderPendingInstallations(): React.ReactNode {
    const {employeeData} = this.state.data;
    let count = 0;
    let amountDue = 0;
    if (
      employeeData &&
      employeeData.DisconnectionList?.length &&
      employeeData.DisconnectionList[0]
    ) {
      count = employeeData?.DisconnectionList[0].count;
      amountDue = employeeData?.DisconnectionList[0].amountdue as any;
    }

    return (
      <ShadowView style={[Styles.employeeInfo, {marginLeft: 5}]}>
        <TouchableOpacity
          onPress={() => {
            if (count) {
              this.onPendingDisconnectionList();
            }
          }}
          style={Styles.dataTable}>
          <View style={Styles.dataTitle}>
            <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
              {Geti18Name('Disconnection List')}
            </Text>
          </View>
          <View style={Styles.dataText}>
            <View>
              <Text type="T" style={[Styles.labelText, {height: 35}]}>
                {Geti18Name('Count')}
              </Text>

              <Text type="T" style={Styles.labelText}>
                {Geti18Name('Amount')}
              </Text>
            </View>
            <View>
              <Text type="T" style={[Styles.labelValue, {paddingLeft: 5}]}>
                {count}
              </Text>
              <Text
                type="T"
                style={[
                  Styles.labelValue,
                  {
                    fontSize: amountDue?.toString().length > 6 ? 15 : 25,
                  },
                ]}>
                {amountDue}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderHTCounts(): React.ReactNode {
    const {employeeData} = this.state.data;
    let htCount = 0;

    if (
      employeeData &&
      employeeData.FortyHPAndHTCount?.length &&
      employeeData.FortyHPAndHTCount[1]
    ) {
      htCount = employeeData?.FortyHPAndHTCount[1].count;
    }

    return (
      <ShadowView style={Styles.employeeInfo}>
        <TouchableOpacity
          onPress={() => {
            if (htCount) {
              this.onHPAndHTInstallationList(
                'GetHTInstallationsDataForEmployee',
                Geti18Name('HT Connections'),
              );
            }
          }}
          style={Styles.dataTable}>
          <View style={Styles.dataTitle}>
            <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
              {Geti18Name('HT Connections')}
            </Text>
          </View>
          <View style={Styles.dataText}>
            <Text type="T" style={Styles.labelText}>
              {Geti18Name('Count')}
            </Text>
            <Text type="T" style={Styles.labelValue}>
              {htCount}
            </Text>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderFortyHPCounts(): React.ReactNode {
    const {employeeData} = this.state.data;
    let hpCount = 0;

    if (
      employeeData &&
      employeeData.FortyHPAndHTCount?.length &&
      employeeData.FortyHPAndHTCount[0]
    ) {
      hpCount = employeeData?.FortyHPAndHTCount[0].count;
    }
    return (
      <ShadowView style={[Styles.employeeInfo, {marginLeft: 5}]}>
        <TouchableOpacity
          onPress={() => {
            if (hpCount) {
              this.onHPAndHTInstallationList(
                'GetFortyHPInstallationsDataForEmployee',
                Geti18Name('40 HP Connections'),
              );
            }
          }}
          style={Styles.dataTable}>
          <View style={Styles.dataTitle}>
            <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
              {Geti18Name('40 HP Connections')}
            </Text>
          </View>
          <View style={Styles.dataText}>
            <Text type="T" style={Styles.labelText}>
              {Geti18Name('Count')}
            </Text>
            <Text type="T" style={Styles.labelValue}>
              {hpCount}
            </Text>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderLiveOutageCounts(): React.ReactNode {
    const {employeeData} = this.state.data;
    let count = 0;

    if (
      employeeData &&
      employeeData.OutageCount?.length &&
      employeeData.OutageCount[0]
    ) {
      count = employeeData?.OutageCount[0].count;
    }
    return (
      <ShadowView style={[Styles.employeeInfo]}>
        <TouchableOpacity
          onPress={() => {
            if (count) {
              this.onOutagesList();
            }
          }}
          style={Styles.dataTable}>
          <View style={Styles.dataTitle}>
            <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
              {Geti18Name('Outages')}
            </Text>
          </View>
          <View style={Styles.dataText}>
            <Text type="T" style={Styles.labelText}>
              {Geti18Name('Count')}
            </Text>
            <Text type="T" style={Styles.labelValue}>
              {count}
            </Text>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderBanner(): React.ReactNode {
    if (!this.state.data.bannerImages?.length) {
      return;
    }
    return (
      <ShadowView
        style={{
          height: 120,
          marginTop: 10,
          marginHorizontal: 10,
          overflow: 'hidden',
        }}>
        <ScrollView style={{elevation: 5}}>
          <FlatListSlider
            data={this.state.data.bannerImages}
            timer={5000}
            imageKey={'url'}
            local={false}
            width={Layout.window.width}
            height={120}
            separator={0}
            loop={true}
            autoscroll={true}
            currentIndexCallback={() => {}}
            onPress={(item: any) => {}}
            indicator
            animation
            indicatorContainerStyle={{
              position: 'absolute',
              bottom: 10,
            }}
          />
        </ScrollView>
      </ShadowView>
    );
  }

  private async getEmployeeData() {
    const googlepushtokenno = await this.checkPermission().catch(
      () => undefined,
    );
    const phone = this.context.user?.CustomerData?.phoneno;
    if (!phone) {
      return Promise.resolve();
    }

    return this.dataService
      .getEmployeeData(phone, googlepushtokenno)
      .then((response: any) => {
        if (response && !response.error) {
          if (response.officetype) {
            this.updateStateData({
              employeeData: response,
            });
            const user = {
              ...this.context.user,
              employeeData: response,
              roleCode: response.roleCode || this.context.user?.roleCode,
              activities: response.activities || this.context.user?.activities,
            };
            this.context.setUser(user);
            return this.setToken(user);
          }
        } else if (response?.status_code == 409) {
          Alert.alert(Geti18Name('Note'), response.message, [
            {
              text: Geti18Name('Exit'),
              onPress: () => {
                const getStoreUrl =
                  Platform.OS == 'ios'
                    ? Contact.iosAppLink
                    : Contact.androidAppLink;

                Linking.openURL(getStoreUrl).then(() => {
                  RNExitApp.exitApp();
                });
              },
            },
          ]);
        }
      })
      .catch(() => Promise.resolve());
  }

  private checkPermission(): Promise<any> {
    if (Platform.OS == 'ios') {
      return Promise.resolve();
    }
    return messaging()
      .requestPermission()
      .then((authStatus: any) => {
        const enabled =
          authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
          authStatus === messaging.AuthorizationStatus.PROVISIONAL;

        if (enabled) {
          return this.getDeviceToken();
        } else {
          return Promise.resolve();
        }
      })
      .catch(() => Promise.resolve());
  }

  private getDeviceToken(): Promise<any> {
    return messaging()
      .getToken()
      .then(token => {
        return Promise.resolve(token);
      })
      .catch(() => Promise.resolve());
  }

  private getBannerImages() {
    return this.dataService
      .getWebURL('GetBannerImages')
      .then((response: any) => {
        if (response && response.urls) {
          this.updateStateData({bannerImages: response.urls});
        }
        return Promise.resolve();
      })
      .catch(() => Promise.resolve());
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }

  private renderPartBActions(): React.ReactNode {
    if (!SHOW_PART_B_DASHBOARD_TILES) {
      return null;
    }

    const user = this.context.user;
    const canAllocate = hasActivityPermission(user, 'ALLOCATE_COMPLAINT');
    const canSearchBulk =
      hasActivityPermission(user, 'SEARCH_COMPLAINT') ||
      hasActivityPermission(user, 'BULK_UPDATE');
    const canRegister = hasActivityPermission(user, 'REGISTER_COMPLAINT');

    const navigateEmp = (screen: string) => {
      this.navigateTo('AuthStack', {
        screen: 'EmployeeNavigator',
        params: {screen},
      });
    };

    return (
      <React.Fragment>
        {canAllocate && (
          <ShadowView style={[Styles.employeeInfo, {marginLeft: 5}]}>
            <TouchableOpacity
              onPress={() => navigateEmp('OfficerQueueAllocateScreen')}
              style={Styles.dataTable}>
              <View style={Styles.dataTitle}>
                <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                  {Geti18Name('PartB.SectionQueue')}
                </Text>
              </View>
              <View style={Styles.dataText}>
                <Text type="T" style={{color: ColorTheme.AUTH_BLUE}}>
                  Allocate &amp; Filter ›
                </Text>
              </View>
            </TouchableOpacity>
          </ShadowView>
        )}
        {canSearchBulk && (
          <ShadowView style={Styles.employeeInfo}>
            <TouchableOpacity
              onPress={() => navigateEmp('OfficerSearchBulkScreen')}
              style={Styles.dataTable}>
              <View style={Styles.dataTitle}>
                <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                  {Geti18Name('PartB.SearchBulk')}
                </Text>
              </View>
              <View style={Styles.dataText}>
                <Text type="T" style={{color: ColorTheme.AUTH_BLUE}}>
                  Search &amp; Close ›
                </Text>
              </View>
            </TouchableOpacity>
          </ShadowView>
        )}
        {canRegister && (
          <ShadowView style={[Styles.employeeInfo, {marginLeft: 5}]}>
            <TouchableOpacity
              onPress={() => navigateEmp('ServiceStationRegisterScreen')}
              style={Styles.dataTable}>
              <View style={Styles.dataTitle}>
                <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                  {Geti18Name('PartB.ServiceStationReg')}
                </Text>
              </View>
              <View style={Styles.dataText}>
                <Text type="T" style={{color: ColorTheme.GREEN}}>
                  Push to SAMPARK ›
                </Text>
              </View>
            </TouchableOpacity>
          </ShadowView>
        )}
        <ShadowView style={Styles.employeeInfo}>
          <TouchableOpacity
            onPress={() => navigateEmp('ComplaintMapScreen')}
            style={Styles.dataTable}>
            <View style={Styles.dataTitle}>
              <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                {Geti18Name('PartB.ComplaintMap')}
              </Text>
            </View>
            <View style={Styles.dataText}>
              <Text type="T" style={{color: ColorTheme.AUTH_BLUE}}>
                GPS Pins &amp; Routes ›
              </Text>
            </View>
          </TouchableOpacity>
        </ShadowView>
        <ShadowView style={[Styles.employeeInfo, {marginLeft: 5}]}>
          <TouchableOpacity
            onPress={() => navigateEmp('OfficerReportsScreen')}
            style={Styles.dataTable}>
            <View style={Styles.dataTitle}>
              <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                {Geti18Name('PartB.OfficerReports')}
              </Text>
            </View>
            <View style={Styles.dataText}>
              <Text type="T" style={{color: ColorTheme.AUTH_BLUE}}>
                Summary &amp; CSV ›
              </Text>
            </View>
          </TouchableOpacity>
        </ShadowView>
      </React.Fragment>
    );
  }

  private onComplaints() {
    const selection = {
      officetype: this.state.data.employeeData?.officetype,
      Entityid: this.state.data.employeeData?.Entityid,
      ...GetLabelAndValueByHierarchy(this.state.data.employeeData),
    };

    this.navigateTo('AuthStack', {
      screen: 'EmployeeNavigator',
      params: {
        screen:
          this.state.data.employeeData?.officetype == 6
            ? 'EmployeeComplaintsScreen'
            : 'ComplaintListScreen',
        params: {selection},
      },
    });
  }

  private onPendingDisconnectionList() {
    const selection = {
      officetype: this.state.data.employeeData?.officetype,
      Entityid: this.state.data.employeeData?.Entityid,
      ...GetLabelAndValueByHierarchy(this.state.data.employeeData),
    };
    // const stateRoute = [
    //     {
    //         officetype: this.state.data.employeeData?.officetype,
    //         Entityid: this.state.data.employeeData?.Entityid,
    //         ...GetLabelAndValueByHierarchy(this.state.data.employeeData),
    //         isActive: true,
    //     },
    // ];
    this.navigateTo('AuthStack', {
      screen: 'EmployeeNavigator',
      params: {
        screen: 'PendingDisconnectionListScreen',
        params: {selection},
      },
    });
  }

  private onHPAndHTInstallationList(
    type:
      | 'GetHTInstallationsDataForEmployee'
      | 'GetFortyHPInstallationsDataForEmployee',
    name: string,
  ) {
    const selection = {
      officetype: this.state.data.employeeData?.officetype,
      Entityid: this.state.data.employeeData?.Entityid,
      type,
      ...GetLabelAndValueByHierarchy(this.state.data.employeeData),
    };

    if (this.state.data.employeeData?.officetype == 6) {
      this.navigateTo('AuthStack', {
        screen: 'EmployeeNavigator',
        params: {
          screen: 'InstallationListByEntityIdScreen',
          params: {selection, name},
        },
      });
    } else {
      this.navigateTo('AuthStack', {
        screen: 'EmployeeNavigator',
        params: {
          screen: 'HPAndHTInstallationListScreen',
          params: {selection, name},
        },
      });
    }
  }

  private onOutagesList() {
    const selection = {
      officetype: this.state.data.employeeData?.officetype,
      Entityid: this.state.data.employeeData?.Entityid,
      ...GetLabelAndValueByHierarchy(this.state.data.employeeData),
    };

    if (this.state.data.employeeData?.officetype == 6) {
      this.navigateTo('AuthStack', {
        screen: 'EmployeeNavigator',
        params: {
          screen: 'EmployeeListOutagesScreen',
          params: {selection},
        },
      });
    } else {
      this.navigateTo('AuthStack', {
        screen: 'EmployeeNavigator',
        params: {
          screen: 'OutageListScreen',
          params: {selection},
        },
      });
    }
  }
}
