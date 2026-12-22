import React from 'react';

import {Styles} from './EditAccountScreenStyle';

import UserContext from '../../../../context/UserContext';
import {Alert} from 'react-native';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {AccountService} from '../../../../business/api/AccountService';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {TouchableOpacityButton, View} from '../../../../core/theme/Themed';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {DateTimePickerInputRef} from '../../../../core/theme/DateTimePicker';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  dob?: Date;
  emailId?: string;
}
export class EditAccountScreen extends BaseScreenComponent<screenDataModel> {
  private accountService: AccountService;
  constructor(props: any) {
    const {params} = props.route;

    super(props, {
      accountId: params,
      dob: params.dob,
      emailId: params.emailId,
    });
    this.accountService = new AccountService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected renderScreen(): React.ReactNode {
    const {params} = this.props.route;
    {
      return params.editType == 'Email'
        ? this.renderEmailEdit()
        : this.renderPhoneEdit();
    }
  }

  private renderPhoneEdit(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <View style={Styles.accountContainer}>
          <DateTimePickerInputRef
            label="DOB"
            mode={'date'}
            value={this.state.data.dob as any}
            onChange={(event, dob) => {
              this.updateStateData({dob: dob});
            }}
          />
        </View>
        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            disabled={!this.state.data.dob || this.state.inProgress}
            text="Update"
            onPress={() => this.onEmilEdit()}></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private renderEmailEdit(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <View style={Styles.accountContainer}>
          <LabelTextInputRef
            maxLength={15}
            label="Email"
            keyboardType={'email-address'}
            value={this.state.data.emailId}
            onChangeText={email =>
              this.updateStateData({emailId: email})
            }></LabelTextInputRef>
        </View>
        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            disabled={!this.state.data.emailId?.length || this.state.inProgress}
            text="Update"
            onPress={() => this.onEmilEdit()}></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private onEmilEdit() {
    const customerData = this.context.user.CustomerData;
    let request = {
      accountid: this.state.data.accountId as any,
      phonenumber: customerData.phoneno,
    };
    this.setState({inProgress: true});

    const accountDetailsRequest = {
      accountid: request.accountid,
      rrnumber: '',
    };
    return this.accountService
      .getAccountDetails(accountDetailsRequest)
      .then((response: any) => {
        if (response && response.AccountInfo.length > 0) {
          // console.log('getAccountDetails', response)
          const accountDetails = this.accountService
            .addAccount({...request, relationship: 'Owner'})
            .then((response: any) => {
              this.setState({inProgress: false});
              // this.accountIdInputRef.current.clear()
              // console.log('addAccount', response)
              if (!response || response.error) {
                Alert.alert(
                  'Account Add Failed',
                  response?.message || ERROR_MESSAGE.ACC_ADD_FAILURE,
                  [
                    {
                      text: 'CANCEL',
                      onPress: () => {
                        this.props.navigation.goBack();
                      },
                      style: 'cancel',
                    },
                    {
                      text: 'TRY',
                      onPress: () => {
                        this.updateStateData({
                          accountId: '',
                        });
                        // console.log('TRY Pressed');
                      },
                    },
                  ],
                );
              } else {
                // Alert.alert('Account Add Success', response.message)
                this.props.navigation.goBack();
              }
            });

          // const getDashboardDetails = this.getDashboardDetails(request.userid);
          return Promise.all([accountDetails]);
        }
      });
  }
}
