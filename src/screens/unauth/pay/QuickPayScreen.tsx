import React from 'react';

import {Styles} from './QuickPayScreenStyle';

import {ScrollView} from 'react-native-gesture-handler';
import {Alert, KeyboardAvoidingView} from 'react-native';

import {
  ControlErrorModel,
  ScreenDataModel,
} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {AccountService} from '../../../business/api/AccountService';
import {TouchableOpacityButton, View} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';
import {LabelTextInputRef} from '../../../core/theme/LabelTextInput';
import {FieldValidator} from '../../../core/utility/Validator';
import {ERROR_MESSAGE} from '../../../business/constants/ErrorMessages';

interface screenDataModel extends ScreenDataModel {
  phoneNumber?: string;
  RAPDRP?: string;
  emailId?: string;
  errors?: {[key: string]: ControlErrorModel};
}
export class QuickPayScreen extends BaseScreenComponent<screenDataModel> {
  private accountService: AccountService;

  constructor(props: any) {
    super(props);
    this.accountService = new AccountService();
  }

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  protected setupData(): void {
    this.setFieldValidators();
    super.setupData();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView style={Styles.container}>
        <KeyboardAvoidingView
          behavior="position"
          // keyboardVerticalOffset={20}
        >
          <View style={Styles.accountContainer}>
            <LabelTextInputRef
              maxLength={15}
              label={Geti18Name('Account ID')}
              error={this.state.data.errors?.RAPDRP}
              keyboardType={'numeric'}
              value={this.state.data.RAPDRP}
              onChangeText={RAPDRP => {
                let errors = this.state.data.errors as any;
                errors['RAPDRP'] = FieldValidator(
                  null,
                  RAPDRP,
                  errors?.RAPDRP.optional,
                  'Account ID',
                );
                this.updateStateData({
                  errors: errors,
                });
                this.updateStateData({RAPDRP});
              }}></LabelTextInputRef>
            <LabelTextInputRef
              maxLength={10}
              label={Geti18Name('Phone Number')}
              keyboardType={'numeric'}
              value={this.state.data.phoneNumber}
              error={this.state.data.errors?.phoneNumber}
              regex={/^[0-9]+$/}
              onChangeText={phoneNumber => {
                let errors = this.state.data.errors as any;
                errors['phoneNumber'] = FieldValidator(
                  'phoneNumber',
                  phoneNumber,
                  errors?.phoneNumber.optional,
                );
                this.updateStateData({errors: errors});
                this.updateStateData({phoneNumber});
              }}></LabelTextInputRef>
            <LabelTextInputRef
              maxLength={100}
              label={Geti18Name('Profile_Screen.Email')}
              keyboardType={'email-address'}
              value={this.state.data.emailId}
              error={this.state.data.errors?.emailId}
              onChangeText={emailId => {
                let errors = this.state.data.errors as any;
                errors['emailId'] = FieldValidator(
                  'email',
                  emailId,
                  errors?.emailId.optional,
                );
                this.updateStateData({errors: errors});
                this.updateStateData({emailId});
              }}></LabelTextInputRef>
          </View>
          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              disabled={this.isControlInvalid() || this.state.inProgress}
              inProgress={this.state.inProgress}
              text={Geti18Name('Bill.Pay')}
              onPress={() => this.onPay()}></TouchableOpacityButton>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    );
  }

  private onPay(): void {
    const validator = this.validateErrorData();
    if (!validator.valid) {
      Alert.alert(Geti18Name('Note'), validator.message);
      return;
    } else {
      this.getAmountDetails();
    }
  }

  private getAmountDetails() {
    const accountid = this.state.data.RAPDRP as string;
    const request = {
      accountid,
      accType: accountid.length === 10 ? 'RAPDRP' : 'NON-RAPDRP',
      refresh: true,
    };
    this.setState({inProgress: true});

    return this.accountService
      .getQuickPayDetails(request)
      .then((response: any) => {
        // console.log('getQuickPayDetails', response);
        this.setState({inProgress: false});

        if (!response || response.error) {
          Alert.alert(
            'Error Occurred',
            response?.message || ERROR_MESSAGE.SERVICE_ERROR,
            [
              {
                text: 'CANCEL',
                onPress: () => {},
                style: 'cancel',
              },
              {
                text: 'TRY',
                onPress: () => {},
              },
            ],
          );
        } else {
          const phoneNumber = this.state.data.phoneNumber || '';
          const accountPhoneNumber = this.state.data.phoneNumber || '';
          const accountId = response?.MyData[0]?.accountid;
          const name = response?.MyData[0]?.name;
          const premiseAddress = response?.MyData[0]?.premiseinfo;
          const emailId = this.state.data.emailId;
          const dueDate = response?.paymentduedate;
          const RRNumber = response?.MyData[0]?.rrnumber;
          const tariffPlan = response?.MyData[0]?.tariffplan;
          const outstandingAmount = response?.outstandingamount;
          const billNumber = response?.billno;
          const userBillNumber = response?.userbillid;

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
                guest: 'true',
              },
            },
          });
        }
      });
  }

  private setFieldValidators(): void {
    let errors = {} as any;
    errors['RAPDRP'] = {
      valid: true,
      optional: false,
      emptyValidatorField: 'RAPDRP',
    };
    errors['emailId'] = {valid: true, optional: true};
    errors['phoneNumber'] = {valid: true, optional: false};
    this.updateStateData({errors});
  }

  private validateErrorData(): {valid: boolean; message: string} {
    let validator: {
      valid: boolean;
      message: string;
      optional?: boolean;
      emptyValidatorField?: string;
    } = {valid: true} as any;
    for (const property in this.state.data.errors) {
      let errors = this.state.data.errors as any;
      validator = errors[property];

      // if (this.isRAPDRPAccount()) {
      //   continue;
      // } else if (property == 'RAPDRP') {
      //   continue;
      // }
      validator = FieldValidator(
        property as any,
        (this.state.data as any)[property] as any,
        validator.optional,
        validator.emptyValidatorField,
      );
      errors[property] = validator;
      // console.log('validator', validator)
      this.updateStateData({errors});

      if (!validator.valid) {
        return validator;
      }
    }
    return validator;
  }

  private isControlInvalid(): boolean {
    let invalid = !this.state.data.RAPDRP?.length;
    let invalidEmail: any = false;
    if (this.state.data.emailId?.length) {
      invalidEmail = !this.state.data.errors?.emailId.valid;
    }
    return (
      invalid ||
      !this.state.data.phoneNumber?.length ||
      !this.state.data.errors?.phoneNumber.valid ||
      invalidEmail
    );
  }
}
