import React from 'react';
import {Alert, KeyboardAvoidingView, ScrollView} from 'react-native';

import {Styles} from './AddAccountScreenStyle';
import UserContext from '../../../../context/UserContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ControlErrorModel,
  ScreenDataModel,
} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {AccountService} from '../../../../business/api/AccountService';
import {
  Picker,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {RelationshipList} from '../../../../core/constants/AppConstants';
import {FieldValidator} from '../../../../core/utility/Validator';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  RAPDRP?: string;
  relationship?: string;
  nickname?: string;
  errors?: {[key: string]: ControlErrorModel};
}
export class AddAccountScreen extends BaseScreenComponent<screenDataModel> {
  private accountService: AccountService;
  constructor(props: any) {
    super(props, {
      RAPDRP: '',
      relationship: 'Owner',
      errors: {} as any,
      nickname: '',
    });
    this.accountService = new AccountService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected setupData(): void {
    this.setFieldValidators();
    super.setupData();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView>
        <KeyboardAvoidingView behavior="position" keyboardVerticalOffset={50}>
          <View style={Styles.container}>
            <View style={Styles.accountContainer}>
              <Picker
                labelText={Geti18Name('Add_Account_Screen.Relationship')}
                error={this.state.data.errors?.relationship}
                enabled={!this.state.inProgress}
                addEmptyOption={false}
                selectedValue={this.state.data.relationship}
                options={RelationshipList as any}
                onValueChange={(relationship: any) => {
                  let errors = this.state.data.errors as any;
                  errors['relationship'] = FieldValidator(
                    'relationship',
                    relationship as string,
                    errors?.relationship.optional,
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({
                    relationship: relationship as string,
                  });
                }}></Picker>
              <LabelTextInputRef
                maxLength={35}
                label={Geti18Name('Add_Account_Screen.Nickname')}
                regex={/^[a-zA-Z0-9]+[a-zA-Z0-9\s]*$/}
                error={this.state.data.errors?.nickname}
                value={this.state.data.nickname}
                onChangeText={nickname => {
                  let errors = this.state.data.errors as any;
                  errors['nickname'] = FieldValidator(
                    null,
                    nickname,
                    errors?.nickname.optional,
                    'Nick Name',
                  );
                  this.updateStateData({
                    errors: errors,
                  });
                  this.updateStateData({nickname});
                }}></LabelTextInputRef>

              <LabelTextInputRef
                maxLength={15}
                label={
                  Geti18Name('Account ID') + '/' + Geti18Name('Consumer ID')
                }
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
            </View>
            <View style={Styles.buttonContainer}>
              <TouchableOpacityButton
                disabled={this.isControlInvalid() || this.state.inProgress}
                inProgress={this.state.inProgress}
                text={Geti18Name('Continue')}
                onPress={() => this.addAccount()}></TouchableOpacityButton>
            </View>
          </View>
        </KeyboardAvoidingView>
      </ScrollView>
    );
  }

  private setFieldValidators(): void {
    let errors = {} as any;
    errors['relationship'] = {valid: false, optional: false};
    errors['nickname'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Nick Name',
    };
    errors['RAPDRP'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'RAPDRP',
    };
    this.updateStateData({errors});
  }

  private addAccount() {
    const customerData = this.context.user.CustomerData;
    let request = {
      accountid: this.state.data.RAPDRP as string,
      phonenumber: customerData.phoneno,
      relationship: this.state.data.relationship as any,
      nickname: this.state.data.nickname as any,
    };
    this.setState({inProgress: true});

    const accountDetailsRequest = {
      accountid: request.accountid,
      rrnumber: 'NA',
      acctype: request.accountid.length === 10 ? 'RAPDRP' : 'NON-RAPDRP',
    };
    return this.accountService
      .getAccountDetails(accountDetailsRequest)
      .then((response: any) => {
        if (
          response &&
          response.AccountInfo &&
          response.AccountInfo.length > 0
        ) {
          const addAccountRef = this.accountService
            .addAccount({...request})
            .then((addResponse: any) => {
              this.setState({inProgress: false});
              if (!addResponse || addResponse.error) {
                const message =
                  addResponse?.message &&
                  addResponse.message.indexOf('Re-Linked') != -1
                    ? ERROR_MESSAGE.ACC_ADD_SUCCESS
                    : addResponse?.message;
                Alert.alert('Note', message || ERROR_MESSAGE.ACC_ADD_FAILURE, [
                  {
                    text: 'OK',
                    onPress: () => {
                      this.props.navigation.goBack();
                    },
                    style: 'cancel',
                  },
                  {
                    text: 'Add Another',
                    onPress: () => {
                      this.updateStateData({
                        RAPDRP: '',
                      });
                    },
                  },
                ]);
              } else {
                Alert.alert(
                  'Account Add Successful',
                  ERROR_MESSAGE.ACC_ADD_SUCCESS,
                  [
                    {
                      text: 'OK',
                      onPress: () => {
                        const {defaultAccountNumber} = this.context.user || {};

                        if (!defaultAccountNumber) {
                          const user = {
                            ...this.context.user,
                            defaultAccountNumber: request.accountid,
                            defaultAccountName: this.state.data.nickname,
                          };
                          this.context.setUser(user);
                          this.setToken(user);
                        }
                        this.navigateTo('HomeScreen', {
                          update: true,
                        });
                      },
                      style: 'cancel',
                    },
                  ],
                );
              }
            })
            .catch(() => {
              this.setState({inProgress: false});
              Alert.alert('Note', ERROR_MESSAGE.ACC_ADD_FAILURE);
            });
          return Promise.all([addAccountRef]);
        } else {
          this.setState({inProgress: false});
          Alert.alert(
            'Note',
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
                    RAPDRP: '',
                  });
                },
              },
            ],
          );
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert('Note', ERROR_MESSAGE.ACC_ADD_FAILURE);
      });
  }

  private isControlInvalid(): boolean {
    return !this.state.data.RAPDRP?.length;
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }
}
