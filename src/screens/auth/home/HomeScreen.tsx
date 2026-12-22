import React from 'react';
import {
  Image,
  RefreshControl,
  Linking,
  Animated,
  Platform,
  Alert,
  BackHandler,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';

import {Styles} from './HomeScreenStyle';

import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {AccountService} from '../../../business/api/AccountService';
import {ComplaintService} from '../../../business/api/ComplaintService';
import {DataService} from '../../../business/api/DataService';
import {BillService} from '../../../business/api/BillService';
import {OutageService} from '../../../business/api/OutageService';
import {
  Icon,
  ScreenView,
  ShadowView,
  Text,
  View,
  WebView,
} from '../../../core/theme/Themed';
import {AppImages} from '../../../assets/images/AppImages';
import {GetStatusColor, ObjectArraySort} from '../../../core/utility/Utilities';
import {ColorTheme} from '../../../core/theme/Colors';
import {AppConstant, Contact} from '../../../core/constants/AppConstants';
import Layout from '../../../core/constants/Layout';
import {ERROR_MESSAGE} from '../../../business/constants/ErrorMessages';
import {Modal} from '../../../core/components/modal/ModalComponent';
import {BaseScreenStyle} from '../../../core/theme/StyledText';
import FlatListSlider from '../../../core/theme/FlatListSlider';
import {Geti18Name} from '../../../i18n/i18n';
import {AuthHeaderComponentScreen} from '../../../business/components/auth-header/AuthHeaderComponentScreen';
import RNExitApp from 'react-native-exit-app';
import {BaseScreenComponentNoFeedback} from '../../../core/components/base-screen/BaseScreenComponentNoFeedback';

// import { ScrollView } from 'react-native-gesture-handler';

const HEADER_MAX_HEIGHT = 100;
const HEADER_MIN_HEIGHT = 60;
const HEADER_SCROLL_DISTANCE = HEADER_MAX_HEIGHT - HEADER_MIN_HEIGHT;

interface screenDataModel extends ScreenDataModel {
  currentPosition?: number;
  showAnimation?: number;
  accountInfo?: any;
  complaints?: Array<any>;
  scrollY?: any;
  addMargin?: any;
  bannerImages?: [];
  outageList?: [];
  isPaymentDetailsModalShown?: boolean;
  isEnvironmentChangeModalShown?: boolean;
  PaymentDetails?: any;
  updateBillDetailsProcess?: boolean;
  viewBillProcess?: boolean;
  viewAccountProcess?: boolean;
  scrollRef?: any;
  environmentChangeCount?: number;
  environment?: string;
}
export class HomeScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private accountService: AccountService;
  private outageService: OutageService;
  private billService: BillService;
  private complaintService: ComplaintService;
  private dataService: DataService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  scrollRef: any;

  constructor(props: any) {
    super(props, {
      scrollY: new Animated.Value(0),
      addMargin: 0,
      isPaymentDetailsModalShown: false,
      isEnvironmentChangeModalShown: false,
      environmentChangeCount: 0,
      environment: 'P',
    });
    this.accountService = new AccountService();
    this.dataService = new DataService();
    this.outageService = new OutageService();
    this.billService = new BillService();
    this.complaintService = new ComplaintService();
    this.loadOnlyOnUpdate = true;
  }

  protected loadData(): Promise<any> {
    return this.getAccounts();
  }

  protected setupData(): void {
    // alert('done');
    // BackHandler.addEventListener(
    //     'hardwareBackPress',
    //     this.handleBackButtonClick
    // );
    super.setupData();
    if (
      this.props.route &&
      this.props.route.params &&
      this.props.route.params.update
    ) {
      this.props.navigation.setParams({update: null});
    }
    if (this.context.user?.updateHomeScreen) {
      const user = {
        ...this.context.user,
        updateHomeScreen: false,
      };
      this.context.setUser(user);
      this.setToken(user);
    }
    // AsyncStorage.getItem('environment').then((value) => {
    //     this.updateStateData({
    //         environment: value as string,
    //     });
    // });
  }

  protected unloadComponent(): void {
    BackHandler.removeEventListener(
      'hardwareBackPress',
      this.handleBackButtonClick,
    );
  }

  protected getAccounts(): Promise<any> {
    const {CustomerData} = this.context.user || {};
    if (!CustomerData) {
      AsyncStorage.clear().then(() => {
        this.navigateTo('UnAuth', null, true);
      });
      return Promise.resolve();
    }
    let defaultAccountNumber = this.context.user?.defaultAccountNumber;
    let defaultAccountName = this.context.user?.defaultAccountName;

    if (!defaultAccountNumber || !defaultAccountName) {
      return this.accountService
        .getAllAccounts(CustomerData.userid)
        .then(
          (response: any) => {
            const accounts = response?.AccountNumbur;
            if (Array.isArray(accounts) && accounts.length > 0) {
              defaultAccountNumber = accounts[0].accountid;
              defaultAccountName = accounts[0].nickname;
              const request = {
                accountid: defaultAccountNumber,
                phonenumber: CustomerData.phoneno,
              };
              const user = {
                ...this.context.user,
                defaultAccountNumber,
                defaultAccountName,
              };
              this.context.setUser(user);
              this.setToken(user);
              return this.getConsumerDashBoardData(request).then(
                () => undefined,
              );
            }
            if (response?.status_code == 409 && response?.message) {
              Alert.alert(Geti18Name('Note'), response.message);
            }
            return Promise.all([
              this.getBannerImages(),
              this.getOutages(),
            ]).then(() => undefined);
          },
          error => {
            if (error?.message) {
              Alert.alert(Geti18Name('Note'), error.message);
            }
            return Promise.all([
              this.getBannerImages(),
              this.getOutages(),
            ]).then(() => undefined);
          },
        )
        .catch(() => {});
    } else {
      const request = {
        accountid: defaultAccountNumber,
        phonenumber: CustomerData.phoneno,
      };
      return this.getConsumerDashBoardData(request);
    }
  }

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  protected renderScreen(): React.ReactNode {
    const marginTop = Platform.OS == 'ios' ? '-14%' : 0;
    return (
      <View style={[Styles.container, {marginTop}]}>
        {this.renderCustomHeader()}
        {/* {this.renderEnvironmentChangeModal()} */}
          <ScrollView
            ref={ref => {
              this.scrollRef = ref;
            }}
            style={Styles.container}
            contentContainerStyle={{flexGrow: 1, paddingBottom: 30}}
            alwaysBounceVertical={true}
            nestedScrollEnabled={true}
            showsVerticalScrollIndicator={true}
            scrollEventThrottle={16}
            overScrollMode="always"
          onScroll={Animated.event(
            [
              {
                nativeEvent: {
                  contentOffset: {
                    y: this.state.data.scrollY,
                  },
                },
              },
            ],
            {useNativeDriver: false},
          )}
          refreshControl={
            <RefreshControl
              style={{}}
              refreshing={this.state.inProgress}
              colors={[ColorTheme.BLUE]}
              onRefresh={() => {
                this.setState({inProgress: true});
                this.loadData()
                  .catch(() => {})
                  .then(() => {
                    this.setState({inProgress: false});
                  });
              }}
            />
          }>
          <ScreenView style={{flex: 1}}>
            {this.renderAccountDetails()}
          </ScreenView>
        </ScrollView>
      </View>
    );
  }

  private renderCustomHeader(): React.ReactNode {
    const headerHeight = this.state.data.scrollY.interpolate({
      inputRange: [0, HEADER_SCROLL_DISTANCE],
      outputRange: [HEADER_MAX_HEIGHT, HEADER_MIN_HEIGHT],
      extrapolate: 'clamp',
    });
    const notificationMargin = this.state.data.scrollY.interpolate({
      inputRange: [0, HEADER_SCROLL_DISTANCE / 2, HEADER_SCROLL_DISTANCE],
      outputRange: [30, 20, 10],
      extrapolate: 'clamp',
    });
    return (
      <React.Fragment>
        <Animated.View
          style={[
            Styles.header,
            // { height: headerHeight }
          ]}>
          <Animated.View style={{marginTop: notificationMargin}}>
            <View style={{flexDirection: 'row'}}>
              <View
                style={{
                  flexDirection: 'row',
                  flexGrow: 1,
                  justifyContent: 'flex-start',
                  alignItems: 'center',
                }}>
                <View>
                  <Image
                    source={AppImages.home_WHITE}
                    style={{height: 60, width: 60}}
                  />
                </View>
                <View style={{}}>
                  <Text
                    style={{
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: ColorTheme.WHITE,
                    }}>
                    {/* {Geti18Name('a')} */}
                    {Geti18Name('Nanna_MESCOM')}
                  </Text>
                </View>
                {/* </TouchableOpacity> */}
              </View>
              <AuthHeaderComponentScreen
                {...this.props}></AuthHeaderComponentScreen>
            </View>
          </Animated.View>
        </Animated.View>
      </React.Fragment>
    );
  }

  private renderContactOption(): React.ReactNode {
    return (
      <ShadowView style={Styles.contactOptionsContainer}>
        <View
          style={{
            height: 100,
            flexDirection: 'row',
            width: '100%',
            justifyContent: 'center',
          }}>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onSharedNavigation('QuickPayScreen')}>
            <Image style={Styles.rupee} source={AppImages.rupee_BLUE} />
            <Text>{Geti18Name('Quick Pay')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[Styles.HomeOptionIcon, {marginTop: 12}]}
            onPress={() => this.onSharedNavigation('MESCOMOfficeScreen')}>
            <Icon
              type="MaterialCommunityIcons"
              name="office-building"
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text style={{textAlign: 'center'}}>
              {Geti18Name('MESCOM_Offices_Screen.MESCOM Offices')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onContact(Contact.Dial1912)}>
            <Icon
              type="MaterialIcons"
              name={'call'}
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text>{Geti18Name('Dial') + '1912'}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onSharedNavigation('ShareScreen')}>
            <Icon
              type="FontAwesome5"
              name={'user-friends'}
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text style={{textAlign: 'center'}}>
              {Geti18Name('Refer Friend')}
            </Text>
          </TouchableOpacity>
        </View>
      </ShadowView>
    );
  }

  private renderContactOption2(): React.ReactNode {
    return (
      <ShadowView style={[Styles.contactOptionsContainer, {marginBottom: 5}]}>
        <View
          style={{
            height: 100,
            flexDirection: 'row',
            width: '100%',
            justifyContent: 'center',
          }}>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onContact(Contact.twitter)}>
            <Icon
              type="Entypo"
              name={'twitter-with-circle'}
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text>{Geti18Name('Twitter')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[Styles.HomeOptionIcon, ,]}
            onPress={() => this.onContact(Contact.facebook)}>
            <Icon
              type="Entypo"
              name={'facebook-with-circle'}
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text>{Geti18Name('Facebook')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onContact(Contact.youtube)}>
            <Icon
              type="Entypo"
              name={'youtube-with-circle'}
              style={{fontSize: 20, color: ColorTheme.BLUE}}
            />
            <Text>{Geti18Name('Youtube')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={Styles.HomeOptionIcon}
            onPress={() => this.onContact(Contact.mescom)}>
            <Image
              source={AppImages.home_BLUE}
              style={{height: 40, width: 40, marginTop: -10}}
            />
            <Text style={{marginTop: -11}}>{Geti18Name('MESCOM')}</Text>
          </TouchableOpacity>
        </View>
      </ShadowView>
    );
  }

  private renderAccountDetails(): React.ReactNode {
    const hasAccount = Boolean(this.context.user?.defaultAccountNumber);
    if (hasAccount) {
      return (
        <View
          style={{
            flex: 1,
            flexDirection: 'column',
            alignItems: 'center',
          }}>
          {(!this.state.data.accountInfo ||
            !this.state.data.accountInfo.MyData) && (
            <View style={Styles.refreshButton}>
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                }}
                onPress={() => {
                  this.setState({inProgress: true});
                  this.loadData().then(() => {
                    this.setState({inProgress: false});
                  });
                }}>
                {/* <Icon name="arrow-downward" type="MaterialIcons" /> */}
                <Icon name="gesture-tap" type="MaterialCommunityIcons" />
                <Text style={{marginLeft: 5}}>
                  {Geti18Name('HomeRefreshNote')}
                </Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={{position: 'relative'}}>
            <View
              style={{
                position: 'absolute',
                backgroundColor: ColorTheme.BLUE,
                height: 60,
                borderBottomLeftRadius: 15,
                borderBottomRightRadius: 15,
                width: '100%',
              }}></View>
            <View style={{width: '100%', paddingHorizontal: 10}}>
              {this.renderAccounts()}
            </View>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
            }}>
            {this.renderBillDetails()}
            {this.renderASDBillDetails()}
            {this.renderPreviousBill()}
            {this.renderBanner()}
            {this.renderComplaint()}
            {this.renderOutages()}
            {this.renderContactOption()}
            {this.renderContactOption2()}
            {this.renderUserGraph()}
          </View>
        </View>
      );
    } else {
      return (
        <View style={{flex: 1, flexDirection: 'column', alignItems: 'center'}}>
          <ShadowView
            style={{
              height: 120,
              ...BaseScreenStyle.BaseCenterAlignment,
              width: '95%',
              margin: 10,
              padding: 10,
            }}>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Icon
                type="MaterialCommunityIcons"
                name={'alert-circle-outline'}
                color={ColorTheme.GRAY_DARK}
                size={15}
              />
              <Text style={{marginLeft: 5}}>No account found</Text>
            </View>
            <TouchableOpacity
              style={{alignItems: 'center', marginTop: 20}}
              onPress={() => this.onAddAccount()}>
              <Icon
                type="MaterialIcons"
                name={'add-circle'}
                color={ColorTheme.BLUE}
                size={25}
              />
              <Text style={{color: ColorTheme.GRAY_DARK}}>Add Account</Text>
            </TouchableOpacity>
          </ShadowView>
          <View
            style={{
              paddingHorizontal: 10,
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
            }}>
            {this.renderBanner()}
            {this.renderOutages()}
            {this.renderContactOption()}
            {this.renderContactOption2()}
          </View>
        </View>
      );
    }
  }

  private renderAccounts(): React.ReactNode {
    let {defaultAccountName, defaultAccountNumber} = this.context.user;
    if (
      !defaultAccountName &&
      this.state.data.accountInfo &&
      this.state.data.accountInfo.MyData &&
      this.state.data.accountInfo.MyData[0]?.name
    ) {
      defaultAccountName = this.state.data.accountInfo.MyData[0]?.name;
      defaultAccountName =
        defaultAccountName.substring(1, 35) +
        (defaultAccountName.substring(35, 1) ? '...' : '');
    }
    return (
      <ShadowView
        style={[
          Styles.accountDetailsContainer,
          {position: 'relative', minHeight: 110},
        ]}>
        {/* <Text style={{ paddingTop: 15, paddingLeft: 30, fontSize: 15 }}>{defaultAccountName ? defaultAccountName : 'Account'},</Text> */}
        <Text
          style={{
            position: 'absolute',
            top: 20,
            fontSize: 16,
            left: 55,
            color: ColorTheme.BLUE,
            textTransform: 'uppercase',
          }}>
          {defaultAccountName || 'USER'}
        </Text>
        <View style={{flexGrow: 1, justifyContent: 'center'}}>
          <TouchableOpacity
            style={{flexDirection: 'row', alignItems: 'center'}}
            onPress={() => this.onViewAccount()}>
            <Icon
              type="MaterialIcons"
              name="account-circle"
              color={ColorTheme.BLUE}
              size={45}
            />
            <View style={{marginLeft: 0, marginTop: 25}}>
              <Text type="T">{defaultAccountNumber}</Text>
            </View>
            {this.state.data.viewAccountProcess && (
              <View
                style={{
                  backgroundColor: ColorTheme.WHITE,
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: Layout.window.width,
                  height: 90,
                  opacity: 0.5,
                }}>
                {this.renderLoading()}
              </View>
            )}
          </TouchableOpacity>
          <View
            style={{
              justifyContent: 'flex-end',
              flexDirection: 'row',
            }}>
            <TouchableOpacity
              style={Styles.buttonControl}
              onPress={() => this.onSwitchAccount()}>
              <Text style={{color: ColorTheme.BLUE}}>
                {Geti18Name('Switch')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={Styles.buttonControl}
              onPress={() => this.onAddAccount()}>
              <Text style={{color: ColorTheme.BLUE}}>{Geti18Name('Add')}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderBillDetails(): React.ReactNode {
    if (this.state.data.updateBillDetailsProcess) {
      return (
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ShadowView style={[Styles.accountDetailsContainer, {height: 90}]}>
            {this.renderLoading()}
          </ShadowView>
        </View>
      );
    }
    let dueDate: Date;
    let dueDateString = '';
    let dueColor = ColorTheme.GREEN;
    let outstandingAmount = this.state.data.accountInfo?.outstandingamount || 0;
    if (
      this.state.data.accountInfo?.paymentduedate ||
      this.state.data.accountInfo?.UsrBillDetails[0]?.paymentduedate
    ) {
      dueDateString =
        this.state.data.accountInfo?.paymentduedate ||
        this.state.data.accountInfo?.UsrBillDetails[0]?.paymentduedate;
      dueDate = new Date(dueDateString);
      dueColor =
        dueDate.valueOf() < new Date().valueOf() && outstandingAmount > 0
          ? ColorTheme.ORANGE
          : ColorTheme.GREEN;
    }
    return (
      <View
        style={{
          flex: 1,
          flexDirection: 'row',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <ShadowView style={[Styles.accountDetailsContainer]}>
          <View
            style={{
              flexGrow: 1,
              flexDirection: 'column',
              alignItems: 'flex-end',
            }}>
            <View
              style={{
                height: 30,
                justifyContent: 'center',
                flexDirection: 'row',
                width: '100%',
                position: 'relative',
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <Image style={Styles.rupee} source={AppImages.rupee_BLUE} />
                <Text
                  style={{
                    fontSize: 20,
                    color: ColorTheme.BLUE,
                    marginLeft: 5,
                  }}>
                  {this.state.data.accountInfo?.outstandingamount || 0}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingLeft: 5,
                }}>
                {outstandingAmount > 0 && (
                  <Text style={{fontSize: 16}}>
                    {this.state.data.accountInfo
                      ? 'Due by ' + dueDateString
                      : ''}
                  </Text>
                )}
                {outstandingAmount == 0 && (
                  <Text style={{fontSize: 16}}>
                    {Geti18Name('No dues pending')}.
                  </Text>
                )}
              </View>
              <Icon
                type="AntDesign"
                name={'caretright'}
                color={dueColor}
                size={20}
                style={{
                  position: 'absolute',
                  top: 0,
                  right: 0,
                  transform: [{rotateZ: '160deg'}],
                }}
              />
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: 'row',
                justifyContent: 'flex-end',
                marginVertical: 10,
                flexWrap: 'wrap',
              }}>
              <TouchableOpacity
                style={[Styles.buttonControl]}
                onPress={() => this.onGroupPayBill()}>
                <Text style={{color: ColorTheme.BLUE}}>
                  {Geti18Name('Home_Screen.Group Pay')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[Styles.buttonControl]}
                onPress={() => this.onPayBill()}>
                <Text style={{color: ColorTheme.BLUE}}>
                  {Geti18Name('Pay Bill')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[Styles.buttonControl]}
                onPress={() => this.onViewBill()}>
                <Text style={{color: ColorTheme.BLUE}}>
                  {Geti18Name('View Bill')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  {
                    paddingRight: 5,
                    // backgroundColor: 'green',
                  },
                ]}
                onPress={() => this.onUpdateBillDetails()}>
                {/* <Text style={{ color: ColorTheme.BLUE }}>
                                    {Geti18Name('Refresh')}
                                </Text> */}
                <Icon
                  name="md-refresh"
                  type="Iconics"
                  size={25}
                  // style={{ marginBottom: 10 }}
                ></Icon>
              </TouchableOpacity>
            </View>
            <View>
              <Text>{Geti18Name('PayUpdateNote')}</Text>
            </View>
          </View>

          {this.state.data.viewBillProcess && (
            <View
              style={{
                backgroundColor: ColorTheme.WHITE,
                position: 'absolute',
                top: 0,
                left: 0,
                width: Layout.window.width,
                height: 90,
                opacity: 0.5,
              }}>
              {this.renderLoading()}
            </View>
          )}
        </ShadowView>
      </View>
    );
  }

  private renderASDBillDetails(): React.ReactNode {
    const outstandingamountasd =
      this.state.data.accountInfo?.outstandingamountasd;
    if (outstandingamountasd == 0) {
      return;
    }
    return (
      <ShadowView style={Styles.statusInfoContainer}>
        <Text type="T" style={{color: ColorTheme.BLUE}}>
          {Geti18Name('Additional Security Deposit')}
        </Text>
        <View style={{flexDirection: 'row'}}>
          <View style={{flex: 1, flexDirection: 'column'}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
              }}>
              <Text>{Geti18Name('Home_Screen.ASD Amount')}</Text>
              <Image style={Styles.rupee} source={AppImages.rupee_BLUE} />
              <Text type="T">{outstandingamountasd}</Text>
            </View>
          </View>
          <View
            style={{
              flex: 1,
              flexDirection: 'column',
              alignItems: 'flex-end',
            }}>
            <TouchableOpacity
              style={{
                borderRadius: 4,
                justifyContent: 'center',
                marginRight: 10,
                minWidth: 80,
                height: 25,
                borderWidth: 1,
                borderColor: ColorTheme.BLUE,
                alignItems: 'center',
              }}
              onPress={() => this.onPayBill(true)}>
              <Text style={{color: ColorTheme.BLUE}}>
                {Geti18Name('Home_Screen.Pay ASD')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderPreviousBill(): React.ReactNode {
    return (
      <ShadowView style={Styles.statusInfoContainer}>
        {this.renderPaymentDetailsModal()}
        <TouchableOpacity
          onPress={() => {
            this.getPaymentDetails();
          }}>
          <Text type="T" style={{color: ColorTheme.BLUE}}>
            {Geti18Name('Home_Screen.Previous Payment')}
          </Text>
          <View style={{flexDirection: 'row'}}>
            <View style={{flex: 1, flexDirection: 'column'}}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                }}>
                <Text>{Geti18Name('Home_Screen.Previous Amount')}</Text>
                <Image style={Styles.rupee} source={AppImages.rupee_BLUE} />
                <Text type="T">
                  {this.state.data.accountInfo?.lastpaymentamount}
                </Text>
              </View>
            </View>
            <View
              style={{
                flex: 1,
                flexDirection: 'column',
                alignItems: 'flex-end',
              }}>
              <Text type={'T'} style={{color: ColorTheme.GREEN}}>
                {Geti18Name('Home_Screen.Paid')}
              </Text>
              <Text style={{fontSize: 10}}>
                {this.state.data.accountInfo?.lastpaymentdate}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderPaymentDetailsModal(): React.ReactNode {
    return (
      <Modal
        visible={this.state.data.isPaymentDetailsModalShown}
        callback={() => {
          this.updateStateData({isPaymentDetailsModalShown: false});
        }}>
        <Text type="H" style={Styles.transactionHeader}>
          {Geti18Name('Transaction Details')}
        </Text>
        <ShadowView
          style={{
            paddingHorizontal: 10,
            marginTop: 10,
            marginVertical: 20,
            marginHorizontal: 10,
          }}>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('MESCOM Transaction Reference Number')}</Text>
            </View>
            <Text type="T">
              :{this.state.data.PaymentDetails?.mescomtrxreferenceno}
            </Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Bill.Bill Number')}</Text>
            </View>
            <Text type="T">: {this.state.data.PaymentDetails?.billid}</Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Transaction Amount')}</Text>
            </View>
            <Text type="T">
              : {this.state.data.PaymentDetails?.totalamountpaid}
            </Text>
          </View>

          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Status of Transaction')}</Text>
            </View>
            <Text type="L" style={{color: 'green'}}>
              {Geti18Name('Successful')}
            </Text>
          </View>

          <View style={[Styles.transactionRowData, {borderBottomWidth: 0}]}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Transaction Date and Time')}</Text>
            </View>
            <Text type="T">
              : {this.state.data.PaymentDetails?.paymentdate}
            </Text>
          </View>
        </ShadowView>

        <View
          style={{
            width: '100%',
            justifyContent: 'flex-end',
            alignItems: 'center',
            flex: 1,
          }}>
          {/* <TouchableOpacityButton
                        text={Geti18Name('Close')}
                        style={{ width: 280 }}
                        onPress={() =>
                            this.updateStateData({
                                isPaymentDetailsModalShown: false,
                            })
                        }
                    ></TouchableOpacityButton> */}

          <TouchableOpacity
            style={{
              width: 280,
              height: 40,
              backgroundColor: ColorTheme.BLUE,
              borderRadius: 6,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 10,
            }}
            onPress={() => {
              this.updateStateData({
                isPaymentDetailsModalShown: false,
              });
            }}>
            <Text type="L" style={{color: ColorTheme.WHITE}}>
              {Geti18Name('Close')}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  private renderComplaint(): React.ReactNode {
    if (this.state.data.complaints && this.state.data.complaints.length) {
      const complaint = this.state.data.complaints[0];
      return (
        <ShadowView style={Styles.statusInfoContainer}>
          <TouchableOpacity
            onPress={() => this.navigateTo(Geti18Name('Complaints'))}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Complaints')}
            </Text>
            <View style={{flexDirection: 'row'}}>
              <View style={{flex: 1, flexDirection: 'column'}}>
                <Text>{complaint.sub_category}</Text>
              </View>
              <View
                style={{
                  flex: 1,
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                }}>
                <Text
                  type={'T'}
                  style={{
                    color: GetStatusColor(complaint.status),
                  }}>
                  {complaint.status}
                </Text>
                <Text style={{fontSize: 10}}>{complaint.createdate}</Text>
              </View>
            </View>
          </TouchableOpacity>
        </ShadowView>
      );
    } else {
      return null;
    }
  }

  private renderUserGraph(): React.ReactNode {
    const {defaultAccountNumber} = this.context.user;
    const billingURL =
      AppConstant.apiEndpoint +
      'Dashboard/BillingDashboard?accountid=' +
      defaultAccountNumber;

    const usageURL =
      AppConstant.apiEndpoint +
      'Dashboard/UsageDashboard?accountid=' +
      defaultAccountNumber;
    const paymentURL =
      AppConstant.apiEndpoint +
      'Dashboard/PaymentsDashboard?accountid=' +
      defaultAccountNumber;

    const thisRef = this;

    return (
      <View style={{width: '100%', position: 'relative'}}>
        <View
          style={{
            // minHeight: 500,
            height: 600,
            width: '100%',
            borderBottomWidth: 1,
            borderBottomColor: ColorTheme.GRAY_LIGHT,
          }}>
          <Text type="L" style={Styles.webViewHeader}>
            Bill Graph
          </Text>
          <WebView source={{uri: billingURL}} />
        </View>
        <View
          style={{
            height: 600,
            width: '100%',
            borderBottomWidth: 1,
            borderBottomColor: ColorTheme.GRAY_LIGHT,
          }}>
          <Text type="L" style={Styles.webViewHeader}>
            Consumption Graph
          </Text>
          <WebView source={{uri: usageURL}} />
        </View>
        <View style={{height: 600, width: '100%'}}>
          <Text type="L" style={Styles.webViewHeader}>
            Payment Graph
          </Text>
          <WebView
            source={{uri: paymentURL}}
            onLoadEnd={() => {
              this.scrollRef?.scrollTo({
                x: 0,
                y: 0,
                animated: true,
              });
            }}
          />
        </View>

        <View
          style={{
            width: '100%',
            height: 1800,
            position: 'absolute',
            backgroundColor: 'transparent',
          }}></View>
      </View>
    );
  }

  private renderOutages(): React.ReactNode {
    const today = new Date();

    // const outages = this.state.data.outageList?.filter((item: any) => {
    //     const day = item.outage_to.substring(0, 2);
    //     const month = item.outage_to.substring(3, 5);
    //     const year = item.outage_to.substring(6, 10);
    //     const meridian = item.outage_to.substring(17);
    //     const hours =
    //         Number(item.outage_to.substring(11, 13)) +
    //         (meridian == 'PM' ? 12 : 0);
    //     const minutes = item.outage_to.substring(14, 16);
    //     const date = new Date(year, month - 1, day, hours, minutes);
    //     return (
    //         today &&
    //         item.outage_to &&
    //         new Date(date).valueOf() > today.valueOf()
    //     );
    // });
    let outagesSort = this.state.data.outageList;
    outagesSort?.forEach((item: any) => {
      const day = item.outage_to.substring(0, 2);
      const month = item.outage_to.substring(3, 5);
      const year = item.outage_to.substring(6, 10);
      const meridian = item.outage_to.substring(17);
      const hours =
        Number(item.outage_to.substring(11, 13)) + (meridian == 'PM' ? 12 : 0);
      const minutes = item.outage_to.substring(14, 16);
      const date = new Date(year, month - 1, day, hours, minutes);
      // return (
      //     today &&
      //     item.outage_to &&
      //     new Date(date).valueOf() > today.valueOf()
      // );
      if (item.outage_to && new Date(date).valueOf() > today.valueOf()) {
        item.formatDate = date;
      }
    });

    const list = outagesSort
      ?.filter((item: any) => !!item.formatDate)
      ?.sort(ObjectArraySort('formatDate' as string, 'asc'));

    let statusView = null;
    if (list && list.length && list[0]) {
      const outage: any = list[0];
      // const outage = this.state.data.outageList[0]
      statusView = (
        <TouchableOpacity
          onPress={() => this.navigateTo(Geti18Name('Outages'))}>
          <Text type="T" style={{color: ColorTheme.BLUE}}>
            {Geti18Name('Outages')} - {Geti18Name(outage.outage_type)}
          </Text>
          <View style={{flexDirection: 'row'}}>
            <View style={{flex: 1, flexDirection: 'column'}}>
              <Text>
                {Geti18Name('Affected Area')} - {outage.area_affected}
              </Text>
            </View>
            <View
              style={{
                flex: 1.2,
                flexDirection: 'column',
                alignItems: 'flex-end',
              }}>
              <Text style={{color: ColorTheme.GRAY_DARK}}>
                {Geti18Name('From')} - {outage.outage_from}
              </Text>
              <Text style={{color: ColorTheme.GRAY_DARK}}>
                {Geti18Name('To')} - {outage.outage_to}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    } else {
      statusView = (
        <TouchableOpacity
          onPress={() => this.navigateTo(Geti18Name('Outages'))}>
          <Text type="T" style={{color: ColorTheme.BLUE}}>
            {Geti18Name('Outages')}
          </Text>
          <View style={{flexDirection: 'row'}}>
            <View style={{flex: 1, flexDirection: 'column'}}>
              <Text>{Geti18Name('Home_Screen.No Outages Currently')}</Text>
            </View>
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <ShadowView style={Styles.statusInfoContainer}>{statusView}</ShadowView>
    );
  }

  protected renderBanner(): React.ReactNode {
    if (!this.state.data.bannerImages?.length) {
      return;
    }
    return (
      <ShadowView style={{height: 120, marginTop: 5, overflow: 'hidden'}}>
        <View style={{flex: 1, elevation: 5}}>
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
            onPress={(item: any) => {
              const imageItem = (this.state.data.bannerImages as Array<any>)[
                item
              ];
              if (imageItem.link) Linking.openURL(imageItem.link);
            }}
            indicator
            animation
            indicatorContainerStyle={{
              position: 'absolute',
              bottom: 10,
            }}
          />
        </View>
      </ShadowView>
    );
  }

  private getConsumerDashBoardData(request: {
    accountid: string;
    phonenumber: string;
  }) {
    return this.accountService
      .getConsumerDashBoardData(request)
      .then((response: any) => {
        if (response && !response.error) {
          this.updateStateData({
            accountInfo: response,
          });
          if (response && response.MyData) {
            this.setAmountDetails(response);
          }
          return Promise.all([
            this.getComplaints(),
            this.getBannerImages(),
            this.getOutages(),
          ]);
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
        } else {
          Promise.all([
            this.getComplaints(),
            this.getBannerImages(),
            this.getOutages(),
          ]);
          Alert.alert('Account Error', response?.message || ERROR_MESSAGE.ACC_FAILURE, [
            {
              text: 'Add Account',
              onPress: () => {
                this.onAddAccount();
              },
            },
            {
              text: 'Switch Account',
              onPress: () => {
                this.onSwitchAccount();
              },
            },
          ]);
        }
      })
      .catch(() =>
        Promise.all([
          this.getComplaints(),
          this.getBannerImages(),
          this.getOutages(),
        ]),
      );
  }

  private onUpdateBillDetails() {
    const {CustomerData} = this.context.user;
    let {defaultAccountNumber} = this.context.user;
    const request = {
      accountid: defaultAccountNumber,
      phonenumber: CustomerData.phoneno,
      refresh: true,
    };
    this.updateStateData({updateBillDetailsProcess: true});

    return this.getAmountDetailsService(request).then((response: any) => {
      this.updateStateData({updateBillDetailsProcess: false});
      if (response && !response.error) {
        this.updateStateData({
          accountInfo: response,
        });
      }
    });
  }

  private getAmountDetailsService(request: {
    accountid: string;
    phonenumber: string;
    refresh: boolean;
  }) {
    // console.log('Before call', new Date().toLocaleString());
    return this.checkPermission().then(googlepushtokenno => {
      // console.log('googlepushtokenno', googlepushtokenno);
      // Alert.alert(`googlepushtokenno ${googlepushtokenno}`);
      // let requestProcessed = false;
      // return new Promise( (resolve, reject)=> {
      // var interval = setTimeout(() => {
      return this.accountService
        .getAmountDetails({...request, googlepushtokenno})
        .then((response: any) => {
          // console.log('getAmountDetails', response);
          if (response.error) {
            if (response.status_code == 409) {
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
            } else if (response.connectionIdMappingRequired) {
              Alert.alert(Geti18Name('Attention') + '!', response.message, [
                {
                  text: Geti18Name('Disagree'),
                  onPress: () => {},
                },
                {
                  text: Geti18Name('Agree'),
                  onPress: () => {
                    this.confirmNewAccountIDMapping(
                      response,
                      request.phonenumber,
                    );
                  },
                },
              ]);
            } else
              Alert.alert(
                Geti18Name('Note'),
                response.message || 'Some error occurred, please try again.',
              );
            // clearInterval(interval);
            // resolve(null);
          }
          return response;
          // requestProcessed = true;
          // resolve(response);
          // });
          // }, 10000);
          // this.accountService
          //   .getAmountDetails({...request, googlepushtokenno})
          //   .then((response: any) => {
          //     // console.log('getAmountDetails', response);
          //     if (response.error && !requestProcessed) {
          //       Alert.alert(
          //         Geti18Name('Note'),
          //         response.message || 'Some error occurred, please try again.',
          //       );
          //       clearInterval(interval);
          //       resolve(null);
          //     }
          //     requestProcessed = true;
          //     resolve(response);
          //   });
        });

      // return this.accountService
      //     .getAmountDetails({ ...request, googlepushtokenno })
      //     .then((response: any) => {
      //         console.log('getAmountDetails', response);
      //         clearInterval(interval)
      //         return Promise.resolve(response);
      //     });
    });
  }

  private setAmountDetails(response: any) {
    const user = {
      ...this.context.user,
      myData: response.MyData[0],
      sectionName: response.SectionName[0],
    };
    this.context.setUser(user);
    this.setToken(user);
  }

  private onAddAccount(): void {
    if (this.state.data.viewAccountProcess) {
      return;
    }
    this.navigateTo('AuthStack', {
      screen: 'HomeNavigator',
      params: {
        screen: 'AddAccountScreen',
        params: {
          accountInfo: this.state.data.accountInfo,
        },
      },
    });
  }

  private onPayBill(isASDPay?: boolean): void {
    if (this.state.data.viewBillProcess) {
      return;
    }

    if (!this.state.data.accountInfo?.MyData) {
      Alert.alert(Geti18Name('Note'), Geti18Name('NoDataExistError'));
      return;
    }
    let {defaultAccountNumber, CustomerData} = this.context.user as any;
    const request = {
      accountid: defaultAccountNumber,
      phonenumber: CustomerData.phoneno,
      refresh: true,
    };
    this.updateStateData({viewBillProcess: true});
    this.getAmountDetailsService(request).then((response: any) => {
      this.updateStateData({viewBillProcess: false});
      if (response && !response.error) {
        this.updateStateData({
          accountInfo: response,
        });
        const phoneNumber = this.context.user?.CustomerData.phoneno;
        const accountPhoneNumber = response?.MyData[0]?.phonenumber;
        const accountId = response?.MyData[0]?.accountid;
        const name = response?.MyData[0]?.name;
        const premiseAddress = response?.MyData[0]?.premiseinfo;
        const emailId = response?.MyData[0]?.emailid;
        const dueDate = response?.UsrBillDetails[0]?.paymentduedate;
        const RRNumber = response?.MyData[0]?.rrnumber;
        const tariffPlan = response?.MyData[0]?.tariffplan;
        const outstandingAmount = isASDPay
          ? response?.outstandingamountasd
          : response?.outstandingamount;
        const billNumber = response?.UsrBillDetails[0]?.billno;
        const userBillNumber = response?.UsrBillDetails[0]?.userbillid;
        const chargeType = isASDPay;
        this.navigateTo('AuthStack', {
          screen: 'HomeNavigator',
          params: {
            screen: 'PayBillScreen',
            params: {
              accountId,
              RRNumber,
              name,
              accountPhoneNumber,
              premiseAddress,
              emailId,
              dueDate,
              tariffPlan,
              outstandingAmount,
              billNumber,
              phoneNumber,
              userBillNumber,
              chargeType,
            },
          },
        });
      }
    });
  }

  private onGroupPayBill(isASDPay?: boolean): void {
    if (!this.state.data.accountInfo?.MyData) {
      Alert.alert(Geti18Name('Note'), Geti18Name('NoDataExistError'));
      return;
    }
    const phoneNumber = this.context.user.CustomerData.phoneno;

    // console.log(outstandingAmount)
    this.navigateTo('AuthStack', {
      screen: 'HomeNavigator',
      params: {
        screen: 'GroupPayBillScreen',
        params: {
          // accountId,
          // RRNumber,
          // name,
          // accountPhoneNumber,
          // premiseAddress,
          // emailId,
          // dueDate,
          // tariffPlan,
          // outstandingAmount,
          // billNumber,
          phoneNumber,
          // userBillNumber,
          // chargeType,
        },
      },
    });
  }

  private onViewBill(): void {
    if (this.state.data.viewBillProcess) {
      return;
    }

    if (!this.state.data.accountInfo?.MyData) {
      Alert.alert(Geti18Name('Note'), Geti18Name('NoDataExistError'));
      return;
    }

    let {defaultAccountNumber, CustomerData} = this.context.user;
    const request = {
      accountid: defaultAccountNumber,
      phonenumber: CustomerData.phoneno,
      refresh: false,
    };
    this.updateStateData({viewBillProcess: true});

    this.getAmountDetailsService(request).then((response: any) => {
      this.updateStateData({viewBillProcess: false});

      if (response && !response.error) {
        this.updateStateData({
          accountInfo: response,
        });
        const billNumber = response?.UsrBillDetails[0]?.billno;
        const phoneNumber = this.context.user.CustomerData.phoneno;
        const accountId = response?.MyData[0]?.accountid;
        const outstandingAmount =
          response?.UsrBillDetails[0]?.outstandingamount;

        this.navigateTo('AuthStack', {
          screen: 'HomeNavigator',
          params: {
            screen: 'ViewBillScreen',
            params: {
              billNumber,
              accountId,
              phoneNumber,
              outstandingAmount,
            },
            // params: { accountId, RRNumber, name, accountPhoneNumber, premiseAddress, emailId, dueDate, tariffPlan, billAmount, billNumber, phoneNumber, userBillNumber }
          },
        });
      }
    });
  }

  private onSwitchAccount(): void {
    if (this.state.data.viewAccountProcess) {
      return;
    }

    this.navigateTo('AuthStack', {
      screen: 'HomeNavigator',
      params: {
        screen: 'SwitchAccountScreen',
        params: {
          accountInfo: this.state.data.accountInfo,
        },
      },
    });
  }

  private onViewAccount(): void {
    if (this.state.data.viewAccountProcess) {
      return;
    }
    if (!this.state.data.accountInfo?.MyData) {
      Alert.alert(Geti18Name('Note'), Geti18Name('NoDataExistError'));
      return;
    }

    // console.log('this.state.data.accountInfo', this.state.data.accountInfo);

    this.navigateTo('AuthStack', {
      screen: 'HomeNavigator',
      params: {
        screen: 'ViewAccountScreen',
        params: {
          accountInfo: this.state.data.accountInfo,
          name: Geti18Name('My Account'),
        },
      },
    });
    // let {defaultAccountNumber, CustomerData} = this.context.user;

    // const request = {
    //   accountid: defaultAccountNumber,
    //   phonenumber: CustomerData.phoneno,
    //   refresh: false,
    // };
    // this.updateStateData({viewAccountProcess: true});

    // this.getAmountDetailsService(request).then((response: any) => {
    //   this.updateStateData({viewAccountProcess: false});
    //   if (response && !response.error) {
    //     this.updateStateData({
    //       accountInfo: response,
    //     });
    //     this.navigateTo('AuthStack', {
    //       screen: 'HomeNavigator',
    //       params: {
    //         screen: 'ViewAccountScreen',
    //         params: {
    //           accountInfo: response,
    //           name: Geti18Name('My Account'),
    //         },
    //       },
    //     });
    //   }
    // });
  }

  private onSharedNavigation(screen: string): void {
    this.navigateTo('Shared', {
      screen: screen,
      params: {},
    });
  }

  private onAuthNavigation(screen: string): void {
    this.navigateTo('AuthStack', {
      screen: 'MoreNavigator',
      params: {
        screen: screen,
        params: {},
      },
    });
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }

  private getComplaints() {
    const {defaultAccountNumber, CustomerData} = this.context.user || {};
    const accountId = defaultAccountNumber || '';
    const mobileNumber = CustomerData?.phoneno;
    if (!mobileNumber) {
      return Promise.resolve();
    }
    return this.complaintService
      .getComplaintHistoryOnMob(accountId, mobileNumber)
      .then((response: any) => {
        if (
          response &&
          !response.error &&
          response.InProgress &&
          response.Resolved
        ) {
          let complaints = [];
          if (response.InProgress && response.InProgress.length) {
            complaints.push(...response.InProgress);
          } else if (response.Resolved && response.Resolved.length) {
            complaints.push(...response.Resolved);
          }
          this.updateStateData({complaints});
        }
        return Promise.resolve();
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

  private getOutages() {
    const {defaultAccountNumber} = (this.context.user || {}) as any;

    return this.outageService
      .getPowerOutages(defaultAccountNumber || '')
      .then((response: any) => {
        if (response && response.OutageData) {
          this.updateStateData({outageList: response.OutageData});
        }
      })
      .catch(() => Promise.resolve());
  }

  private getPaymentDetails() {
    const {defaultAccountNumber} = this.context.user;
    const {lastpaymentamount, lastpaymentdate} = this.state.data.accountInfo;
    if (lastpaymentdate) {
      this.billService
        .getPaymentetails(
          defaultAccountNumber,
          lastpaymentdate,
          lastpaymentamount,
        )
        .then((response: any) => {
          if (response.PaymentDetails && response.PaymentDetails[0]) {
            // console.log(response.PaymentDetails[0]);
            this.updateStateData({
              isPaymentDetailsModalShown: true,
              PaymentDetails: response.PaymentDetails[0],
            });
          } else {
            Alert.alert(Geti18Name('Note'), response.message);
          }
        });
    }
  }

  private onContact(url: string) {
    Linking.openURL(url).then(() => {});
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
          // console.log('Authorization status:', authStatus);
          return this.getDeviceToken();
        } else {
          return Promise.resolve();
        }
      });
  }

  private getDeviceToken(): Promise<any> {
    return messaging()
      .getToken()
      .then(token => {
        return Promise.resolve(token);
      });
  }

  private confirmNewAccountIDMapping(
    data: {
      accountid: string;
      connectionid: string;
    },
    phonenumber: string,
  ) {
    this.setState({screenLoading: true});

    const {accountid, connectionid} = data;

    Promise.all([
      this.accountService.confirmNewAccountIDMapping({
        connectionid,
        accountid,
        phone: phonenumber,
        group: false,
      }),
      this.accountService.getConsumerDashBoardData({
        accountid,
        phonenumber,
      }),
    ]).then(
      (response: any) => {
        // console.log('confirmNewAccountIDMapping', response);
        this.setState({screenLoading: false});
        if (response[1]) {
          this.updateStateData({
            accountInfo: response[1],
          });
          const user = {
            ...this.context.user,
            defaultAccountNumber: connectionid,
          };
          this.context.setUser(user);
          this.setToken(user);
          if (response[1].MyData) {
            this.setAmountDetails(response);
          }
        }
      },
      () => {
        this.setState({screenLoading: false});
      },
    );
  }

  private handleBackButtonClick() {
    // alert('back');
    if (this.state.data.isPaymentDetailsModalShown) {
      this.updateStateData({isPaymentDetailsModalShown: false});
    }
    return true;
  }
}
