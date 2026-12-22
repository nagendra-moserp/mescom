import React, {ReactNode} from 'react';
import {
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  NativeModules,
  Platform,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import RNOtpVerify from 'react-native-otp-verify';
import {TouchableOpacity} from 'react-native-gesture-handler';

import {Styles} from './OTPScreenStyle';

import UserContext, {
  isStaffOrFieldUser,
  resolveRoleCode,
} from '../../../context/UserContext';
import BackgroundTimer from 'react-native-background-timer';

import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {RegistrationService} from '../../../business/api/RegistrationService';
import {
  Icon,
  TouchableOpacityButton,
  View,
  Text,
  TextInput,
} from '../../../core/theme/Themed';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Geti18Name} from '../../../i18n/i18n';
interface screenDataModel extends ScreenDataModel {
  otp?: string;
  optTimer?: string;
  otpExpired?: boolean;
}
export class OTPScreen extends BaseScreenComponentOnMount<screenDataModel> {
  public registrationService: RegistrationService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  private maskPhone = '';
  private customerDetails: {
    email: string;
    otp: string;
    phoneno: string;
    userid: string;
  };
  private otpTimer: any;

  constructor(props: any) {
    super(props, {
      optTimer: '02:00',
      otpExpired: false,
      otp: '',
    });
    this.registrationService = new RegistrationService();
    this.customerDetails = {} as any;
  }

  protected setupDataOnMount(): void {
    this.customerDetails = this.state.routeData?.CustomerDetails;
    if (!this.customerDetails?.phoneno) {
      this.setState({screenLoading: false});
      Alert.alert(
        Geti18Name('Note'),
        'Session details missing. Please enter your mobile number again.',
        [
          {
            text: Geti18Name('Ok'),
            onPress: () => this.props.navigation.goBack(),
          },
        ],
      );
      return;
    }
    const phone = this.customerDetails.phoneno.toString();
    this.maskPhone =
      phone.substring(0, 1) + 'xxxxxx' + phone.substring(phone.length - 3);
    this.setState({screenLoading: false});
    this.startOTPTimer();
    this.getHash();
    this.startListeningForOtp();
  }

  protected unloadComponent(): void {
    if (this.otpTimer) {
      BackgroundTimer.clearInterval(this.otpTimer);
      BackgroundTimer.stop();
      this.otpTimer = false;
    }
    try {
      if (Platform.OS === 'android') {
        RNOtpVerify.removeListener();
        NativeModules.SmsUserConsent?.stopSmsConsent?.();
      }
    } catch {}
  }

  protected setComponentData(): void {
    this.statusBarColor = 'light';
  }

  protected renderScreen() {
    const userPlus = (
      <Icon type="AntDesign" name={'mobile1'} style={Styles.iconStyle} />
    );
    return (
      <ScrollView>
        <KeyboardAvoidingView
          style={[Styles.baseContainer]}
          behavior="position"
          keyboardVerticalOffset={50}>
          {/* <ScrollView> */}
          <View style={Styles.registerContainer}>
            <View style={Styles.ScreenHeaderContainer}>
              <View style={Styles.HeaderNavigationContainer}>
                <TouchableOpacity
                  onPress={() => this.props.navigation.goBack()}
                  style={{
                    ...BaseStyle.BaseCenterAlignment,
                  }}>
                  <Icon
                    type={'Ionicons'}
                    name={'ios-arrow-back'}
                    style={BaseStyle.HeaderNavigationIcon}
                  />
                </TouchableOpacity>
              </View>
              <View style={Styles.HeaderTitleContainer}>
                <Text style={Styles.HeaderTitleTextContainer}>Confirm OTP</Text>
              </View>
            </View>
            <View style={Styles.iconContainer}>
              <View style={Styles.outerCircle}>
                <View style={Styles.innerCircle}>{userPlus}</View>
              </View>
            </View>
            <View style={Styles.descriptionContainer}>
              <Text style={Styles.mainText}>
                Please enter your OTP sent your mobile number
              </Text>
              <Text style={Styles.subText}>
                Verification code has been sent to your Mobile Number +91
                {this.maskPhone}
              </Text>
            </View>
          </View>
          {!this.state.data.otpExpired && this.renderOTPAutoReadLoading()}
          {this.renderLoginControl()}
        </KeyboardAvoidingView>
      </ScrollView>
    );
  }

  private renderLoginControl(): ReactNode {
    return (
      <View style={Styles.controlContainer}>
        <View style={Styles.otpControlContainer}>
          <TextInput
            placeholder={'......'}
            style={Styles.otpControl}
            maxLength={6}
            keyboardType={'number-pad'}
            autoComplete={'sms-otp'}
            textContentType={'oneTimeCode'}
            value={this.state.data.otp}
            onChangeText={otp => this.updateStateData({otp})}
          />
        </View>
        <View style={Styles.timeContainer}>
          <Text
            style={{
              fontSize: 20,
              marginVertical: 5,
              color: ColorTheme.GRAY_DARK,
            }}>
            {this.state.data.optTimer}
          </Text>
          <TouchableOpacity
            onPress={this.resendOTP}
            disabled={!this.state.data.otpExpired}>
            <Text
              type="T"
              style={{
                marginVertical: 5,
                textDecorationLine: 'underline',
                color: this.state.data.otpExpired
                  ? ColorTheme.BLUE
                  : ColorTheme.GRAY_DARK,
              }}>
              Resend OTP
            </Text>
          </TouchableOpacity>
        </View>
        <View style={[Styles.buttonContainer]}>
          <TouchableOpacityButton
            onPress={() => this.onConfirmOTP()}
            disabled={Number(this.state.data.otp?.length) < 6}
            text="Next"></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private renderOTPAutoReadLoading(): ReactNode {
    return (
      <View style={{justifyContent: 'center', alignItems: 'center'}}>
        {this.renderLoadingScreen()}
        <Text style={{marginTop: 30}}>Auto reading OTP...</Text>
      </View>
    );
  }

  private getHash() {
    if (Platform.OS !== 'android') {
      return;
    }
    RNOtpVerify.getHash()
      .then(hash => {
        if (this.customerDetails.phoneno == '9980836494') {
          Alert.alert('hi' + hash);
        }
      })
      .catch(() => {});
  }

  private handleOtpSmsMessage(message: string) {
    if (!message || message === 'Timeout Error.') {
      return;
    }
    const match = /\b(\d{6})\b/.exec(message) || /(\d{4,6})/.exec(message);
    const otp = match ? match[1] : null;
    if (otp) {
      try {
        RNOtpVerify.removeListener();
        NativeModules.SmsUserConsent?.stopSmsConsent?.();
      } catch {}
      Keyboard.dismiss();
      this.updateStateData({otp});
      this.confirmOTP({
        mobileno: this.customerDetails.phoneno,
        otpno: otp,
      });
    }
  }

  private startListeningForOtp() {
    if (Platform.OS !== 'android') {
      return;
    }
    try {
      RNOtpVerify.removeListener();
      NativeModules.SmsUserConsent?.stopSmsConsent?.();
    } catch {}

    // 1. SMS Retriever API (zero-tap when SMS uses <#> + app hash)
    RNOtpVerify.getOtp()
      .then(() => {
        RNOtpVerify.addListener(message => this.handleOtpSmsMessage(message));
      })
      .catch(() => {});

    // 2. SMS User Consent API (works with standard DLT templates without <#>)
    if (NativeModules.SmsUserConsent?.requestSmsConsent) {
      NativeModules.SmsUserConsent.requestSmsConsent()
        .then((message: string) => this.handleOtpSmsMessage(message))
        .catch(() => {});
    }
  }

  private onConfirmOTP = () => {
    const registrationData = this.ValidateData();
    if (!registrationData.isValid || !this.customerDetails) {
      this.alertInvalidOTP(registrationData.message);
      return;
    }
    const request = {
      mobileno: this.customerDetails.phoneno,
      otpno: registrationData.data.otp,
    };
    this.confirmOTP(request);
  };

  private confirmOTP(request: any) {
    if (this.state.screenLoading) {
      return;
    }
    this.setState({screenLoading: true});
    this.registrationService.confirmOTP(request).then(
      (result: any) => {
        if (!result) {
          this.setState({screenLoading: false});
          Alert.alert(
            Geti18Name('Note'),
            'Unable to reach the MESCOM server. Please check your connection and try again.',
          );
          return Promise.resolve(null);
        }
        if (result.error) {
          this.setState({screenLoading: false});
          this.updateStateData({otp: ''});
          Alert.alert(
            Geti18Name('Note'),
            result.message || 'Please enter valid OTP.',
          );
          return Promise.resolve(result);
        }
        this.context.setUser(result);
        this.setToken(result).then(() => {
          if (isStaffOrFieldUser(result)) {
            const target =
              resolveRoleCode(result) === 'POWERMAN'
                ? 'PowermanBottomTabNavigator'
                : 'EmployeeBottomTabNavigator';
            this.navigateTo(
              'AuthStack',
              {
                screen: target,
              },
              true,
            );
          } else {
            this.navigateTo('Auth', null, true);
          }
        });
      },
      () => {
        this.setState({screenLoading: false});
        this.updateStateData({otp: ''});
        Alert.alert(
          Geti18Name('Note'),
          'OTP verification failed. Please try again.',
        );
      },
    );
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }

  private ValidateData(): {isValid: boolean; data: any; message: any} {
    let isValid = true;
    let message = '';
    let data = {};
    const otp = this.state.data.otp;
    if (!otp || otp.length == 0) {
      isValid = false;
      message = 'Please enter OTP number';
    } else {
      data = {otp};
    }
    return {
      isValid,
      message,
      data,
    };
  }

  private alertInvalidOTP(message: string) {
    Alert.alert(
      'Registration Error',
      message ? message : 'Invalid OTP, Please try again.',
      [
        {
          text: 'CANCEL',
          onPress: () => {},
          style: 'cancel',
        },
        {text: 'TRY', onPress: () => {}},
      ],
    );
  }

  private startOTPTimer() {
    // console.log('startOTPTimer', this.otpTimer);
    const otpTimer = 60 * 2;
    let timer = otpTimer;
    let minutes: number, seconds: number;
    if (this.otpTimer) {
      BackgroundTimer.clearInterval(this.otpTimer);
      BackgroundTimer.stop();
      this.updateStateData({otpExpired: false});
    }

    this.otpTimer = BackgroundTimer.setInterval(() => {
      minutes = parseInt((timer / 60).toString(), 10);
      seconds = parseInt((timer % 60).toString(), 10);
      let optTimer = minutes < 10 ? '0' + minutes : minutes;
      optTimer = optTimer + ':' + (seconds < 10 ? '0' + seconds : seconds);
      this.updateStateData({optTimer});
      if (--timer < 0) {
        timer = otpTimer;
        this.updateStateData({otpExpired: true});
        BackgroundTimer.clearInterval(this.otpTimer);
        this.otpTimer = false;
      }
    }, 1000);
  }

  private resendOTP = () => {
    if (!this.customerDetails) {
      this.props.navigation.navigate('RegisterAgreementScreen');
      return;
    }
    this.startOTPTimer();
    this.setState({screenLoading: true});
    const request = {
      mobileno: this.customerDetails.phoneno,
      imeino: 'test',
      googlepushtokenno: 'test',
      emailid: 'p@p.com',
    };
    this.registrationService.sendOTP(request).then(
      (result: any) => {
        this.setState({screenLoading: false});
        if (!result || result.error || !result.CustomerDetails) {
          Alert.alert(
            Geti18Name('Note'),
            result?.message || 'Unable to resend OTP. Please try again.',
          );
          return;
        }
        this.customerDetails = result.CustomerDetails;
        this.updateStateData({otp: ''});
        this.startListeningForOtp();
      },
      () => {
        this.setState({screenLoading: false});
        this.props.navigation.navigate('RegisterAgreementScreen');
      },
    );
  };
}
