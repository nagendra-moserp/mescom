import React, {ReactNode} from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Alert,
  Platform,
  Linking,
} from 'react-native';
import RNExitApp from 'react-native-exit-app';
import {ScrollView} from 'react-native-gesture-handler';
import {AppImages} from '../../../assets/images/AppImages';
import {RegistrationService} from '../../../business/api/RegistrationService';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {Contact} from '../../../core/constants/AppConstants';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../core/theme/LabelTextInput';
import {Text, TouchableOpacityButton, View} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';
import {Styles} from './RegisterScreenStyle';

interface screenDataModel extends ScreenDataModel {
  phoneNumber?: string;
}
export class RegisterScreen extends BaseScreenComponent<screenDataModel> {
  public registrationService: RegistrationService;

  constructor(props: any) {
    super(props, {phoneNumber: ''});
    this.registrationService = new RegistrationService();
  }

  protected setupData(): void {
    this.setState({screenLoading: false});
  }

  protected setComponentData(): void {
    this.statusBarColor = 'light';
    // this.addBaseMargin = false;
  }

  protected renderScreen(): React.ReactNode {
    return (
      <React.Fragment>
        <ScrollView>
          <View style={Styles.logoContainer}>
            <Image style={Styles.logo} source={AppImages.logo} />
            <Text
              style={{
                paddingHorizontal: '10%',
                textAlign: 'center',
                flexWrap: 'wrap',
                color: ColorTheme.BLUE,
              }}>
              We request you to complete OTP based mobile number registration
            </Text>
          </View>
          {/* <KeyboardAvoidingView
          style={{minHeight: '35%'}}
          behavior="height"
          keyboardVerticalOffset={1.2}>
          {this.renderRegisterControl()}
        </KeyboardAvoidingView> */}
          {this.renderRegisterControl()}
        </ScrollView>
      </React.Fragment>
    );
  }

  private renderRegisterControl(): ReactNode {
    return (
      <View style={Styles.formContainer}>
        <View style={Styles.inputControlContainer}>
          <LabelTextInputRef
            style={[{letterSpacing: 3, textAlign: 'center'}]}
            maxLength={10}
            label="Phone Number"
            labelAlign="center"
            keyboardType={'numeric'}
            value={this.state.data.phoneNumber}
            regex={/^[0-9]+$/}
            onChangeText={phoneNumber => {
              this.updateStateData({phoneNumber});
            }}
            // prefix={phoneIcon}
            textAlign={'center' as any}></LabelTextInputRef>
        </View>

        <View
          style={{
            width: '100%',
            marginBottom: 10,
            alignItems: 'center',
          }}>
          <TouchableOpacityButton
            text="Continue"
            style={{marginVertical: 0}}
            onPress={this.login}
            disabled={
              !this.state.data.phoneNumber?.length
            }></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private login = () => {
    const registrationData = this.ValidateData();
    if (!registrationData.isValid) {
      this.alertInvalidUser(registrationData.message);
      return;
    }
    this.setState({screenLoading: true});
    const request = {
      mobileno: registrationData.data.phoneNumber,
      imeino: 'test',
      googlepushtokenno: 'test',
      emailid: 'p@p.com',
    };
    this.registrationService.sendOTP(request).then(
      (response: any) => {
        this.setState({screenLoading: false});
        if (!response) {
          this.alertInvalidUser(
            'Unable to reach the MESCOM server. Please check your connection or local server forwarding (port 46918) and try again.',
          );
          return;
        }
        if (!response.error && response.CustomerDetails) {
          this.navigateTo('OTPScreen', {
            CustomerDetails: response.CustomerDetails,
          });
        } else if (response.status_code == 409) {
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
          this.alertInvalidUser(
            response.message || 'Unable to send OTP. Please try again.',
          );
        }
      },
      error => {
        this.setState({screenLoading: false});
        this.alertInvalidUser(
          error?.message || 'Unable to send OTP. Please try again.',
        );
      },
    );
  };

  private alertInvalidUser(message: string) {
    Alert.alert(
      'Registration Error',
      message ? message : 'Invalid password, Please try again.',
      [
        {
          text: 'CANCEL',
          onPress: () => {},
          style: 'cancel',
        },
        {
          text: 'TRY',
          onPress: () => {
            // console.log('OK Pressed')
          },
        },
      ],
    );
  }

  private ValidateData(): {isValid: boolean; data: any; message: any} {
    let isValid = true;
    let message = '';
    let data = {};
    const phoneNumber = this.state.data.phoneNumber;
    if (!phoneNumber || phoneNumber.length != 10) {
      isValid = false;
      message = 'Please fill valid phone number';
    } else {
      data = {phoneNumber};
    }
    return {
      isValid,
      message,
      data,
    };
  }
}
