import React from 'react';
import {Alert, Image, ScrollView} from 'react-native';
import {AppImages} from '../../../assets/images/AppImages';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Modal} from '../../../core/components/modal/ModalComponent';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {AppConstant} from '../../../core/constants/AppConstants';
import {ColorTheme} from '../../../core/theme/Colors';
import {
  CheckBox,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
  WebView,
} from '../../../core/theme/Themed';

import packageJson from '../../../../package.json';

interface screenDataModel extends ScreenDataModel {
  showLoadingAnimation?: boolean;
  isTermsAndConditionVisible?: boolean;
  toggleCheckBox?: boolean;
}

export class RegisterAgreementScreen extends BaseScreenComponentOnMount<screenDataModel> {
  constructor(props: any) {
    super(props, {
      showLoadingAnimation: true,
      isTermsAndConditionVisible: false,
    });
  }

  protected setComponentData(): void {
    this.statusBarColor = 'light';
    this.addBaseMargin = true;
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView>
        <View
          style={{
            marginTop: 60,
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}>
          <View style={{alignItems: 'center'}}>
            <Text style={{color: ColorTheme.BLUE, fontWeight: 'bold'}}>
              ಮಂಗಳೂರು ವಿದ್ಯುಚ್ಛಕ್ತಿ ಸರಬರಾಜು ಕಂಪೆನಿ ನಿಯಮಿತ
            </Text>
            <Text style={{fontSize: 11, fontWeight: 'bold'}}>
              (ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ಸ್ವಾಮ್ಯಕ್ಕೆ ಒಳಪಟ್ಟಿದೆ)
            </Text>
            <Text style={{color: ColorTheme.BLUE, fontWeight: 'bold'}}>
              ಮೆಸ್ಕಾಂನ ಅಧಿಕೃತ ಮೊಬೈಲ್ ಆಪ್
            </Text>
          </View>
          <View style={{marginTop: 60}}>
            <Text
              style={{
                color: ColorTheme.BLUE,
                fontWeight: 'bold',
                fontSize: 20,
                marginBottom: 5,
              }}>
              ನನ್ನ ಮೆಸ್ಕಾಂ
            </Text>
          </View>
          <Image
            source={AppImages.logo}
            style={{
              width: 120,
              height: 120,
              borderColor: ColorTheme.BLUE,
              borderWidth: 1,
              borderRadius: 60,
              marginVertical: 20,
            }}></Image>
          <View>
            <Text
              style={{
                color: ColorTheme.BLUE,
                fontWeight: 'bold',
                fontSize: 20,
              }}>
              Nanna MESCOM
            </Text>
          </View>
          <View style={{alignItems: 'center', marginTop: '10%'}}>
            <Text style={{color: ColorTheme.BLUE, fontWeight: 'bold'}}>
              Mangalore Electricity Supply Company Limited
            </Text>
            <Text style={{fontSize: 11, fontWeight: 'bold'}}>
              (Government of Karnataka Undertaking)
            </Text>
            <Text style={{color: ColorTheme.BLUE, fontWeight: 'bold'}}>
              Official Mobile App of MESCOM
            </Text>
          </View>
        </View>
        <View style={{justifyContent: 'center', alignItems: 'center'}}>
          <View style={{minHeight: 60, paddingHorizontal: 30, marginTop: 15}}>
            <Text
              style={{
                textAlign: 'justify',
                fontSize: 10,
              }}>
              {'  '}Terms of service are the legal agreements between a service
              provider and a person who wants to use that service. The person
              must agree to abide by the terms of service in order to use the
              offered service.
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              width: '85%',
              marginTop: 10,
            }}>
            <View style={{width: 40}}>
              <CheckBox
                disabled={false}
                selected={this.state.data.toggleCheckBox as boolean}
                onPress={() => {
                  this.updateStateData({
                    toggleCheckBox: !this.state.data.toggleCheckBox,
                  });
                }}
              />
            </View>
            <View style={{flexWrap: 'wrap'}}>
              <TouchableOpacity
                onPress={() => this.handleTermsAndConditionsVisibility(true)}>
                <Text
                  style={{
                    color: ColorTheme.BLUE,
                    textDecorationLine: 'underline',
                  }}>
                  I have read and accepted all the terms and conditions.
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <View style={{width: '100%', alignItems: 'center', marginTop: 10}}>
            <TouchableOpacityButton
              disabled={!this.state.data.toggleCheckBox}
              text="Register"
              onPress={() =>
                this.navigateToRegister()
              }></TouchableOpacityButton>
          </View>
          <Text style={{fontSize: 10}}>V - {packageJson.version}</Text>
        </View>
        {this.renderTermsAndCondition()}
      </ScrollView>
    );
  }

  private renderTermsAndCondition(): React.ReactNode {
    return (
      <Modal
        visible={this.state.data.isTermsAndConditionVisible}
        callback={() => {
          this.handleTermsAndConditionsVisibility(false);
        }}>
        <WebView
          style={{
            marginHorizontal: 10,
            marginVertical: 20,
            backgroundColor: ColorTheme.BLUE_LIGHT,
          }}
          source={{
            uri: AppConstant.termsAndConditionsUrl,
          }}
        />
      </Modal>
    );
  }

  private navigateToRegister() {
    this.navigateTo('UnAuthStack', {
      screen: 'RegisterNavigator',
      params: {
        screen: 'RegisterScreen',
        params: {},
      },
    });
  }

  private handleTermsAndConditionsVisibility(
    isTermsAndConditionVisible: boolean,
  ) {
    this.updateStateData({isTermsAndConditionVisible});
  }
}
