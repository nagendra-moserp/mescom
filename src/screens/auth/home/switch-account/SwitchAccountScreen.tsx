import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {Styles} from './SwitchAccountScreenStyle';
import UserContext from '../../../../context/UserContext';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {AccountService} from '../../../../business/api/AccountService';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {
  Icon,
  Picker,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {BaseScreenStyle} from '../../../../core/theme/StyledText';
import {ColorTheme} from '../../../../core/theme/Colors';
import {Geti18Name} from '../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  defaultAccountNumber?: string;
  defaultAccountName?: string;
  AccountNumbers?: [];
}
export class SwitchAccountScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private accountService: AccountService;
  private valueChanged = false;
  constructor(props: any) {
    super(props, {
      defaultAccountNumber: '',
      defaultAccountName: '',
      AccountNumbers: [],
    });
    this.accountService = new AccountService();
  }

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected loadDataOnMount(): Promise<any> {
    return this.getAllAccounts();
  }

  protected setupDataOnMount(): void {
    const defaultAccountNumber = this.context.user.defaultAccountNumber;
    this.updateStateData({defaultAccountNumber});
    this.setState({screenLoading: false});
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        {this.state.data.AccountNumbers?.length
          ? this.renderAccountList()
          : this.renderAddAccount()}
      </View>
    );
  }

  private renderAccountList() {
    return (
      <React.Fragment>
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            width: '90%',
            borderRadius: 6,
          }}>
          <Picker
            addEmptyOption={false}
            labelText={Geti18Name('Default Account')}
            enabled={!this.state.inProgress}
            selectedValue={this.state.data.defaultAccountNumber}
            options={this.state.data.AccountNumbers as any}
            labelKey={'accountid'}
            valueKey={'accountid'}
            addOtherLabel={'nickname'}
            onValueChange={(accountNumber: any) => {
              this.updateStateData({
                defaultAccountNumber: accountNumber as any,
              });
              this.valueChanged = true;
            }}></Picker>
        </View>

        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            disabled={!this.valueChanged}
            text={Geti18Name('Switch')}
            onPress={() =>
              this.updateDefaultAccount()
            }></TouchableOpacityButton>
        </View>

        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            text={Geti18Name('Add')}
            onPress={() => this.onAddAccount()}></TouchableOpacityButton>
        </View>
      </React.Fragment>
    );
  }

  private renderAddAccount() {
    return (
      <React.Fragment>
        <View
          style={{
            height: 150,
            ...BaseScreenStyle.BaseCenterAlignment,
            borderBottomColor: ColorTheme.GRAY_LIGHT,
            borderBottomWidth: 1,
            width: '100%',
            marginBottom: 5,
            borderRadius: 4,
            paddingHorizontal: 10,
            paddingTop: 10,
            paddingBottom: 10,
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
        </View>
      </React.Fragment>
    );
  }

  // private getAllAccounts(): Promise<any> {
  //   const customerData: CustomerDataModel = this.context.user.CustomerData;
  //   return this.accountService.getAllAccounts(customerData.userid).then((response: any) => {
  //     this.accounts = response.AccountNumbur.map((account: any, i: number) => {
  //       return <Picker.Item key={i} value={account.accountid.toString()} label={account.accountid.toString()} />
  //     });
  //     return Promise.resolve()
  //   }, () => {
  //     return Promise.resolve()
  //   })
  // }
  private getAllAccounts(): Promise<any> {
    const customerData: any = this.context.user?.CustomerData;
    if (!customerData?.userid) {
      return Promise.resolve();
    }
    return this.accountService
      .getAllAccounts(customerData.userid)
      .then((response: any) => {
        if (response && !response.error && Array.isArray(response.AccountNumbur)) {
          this.updateStateData({
            AccountNumbers: response.AccountNumbur,
          });
        }
        return Promise.resolve();
      })
      .catch(() => Promise.resolve());
  }

  private onAddAccount(): void {
    this.navigateTo('AddAccountScreen');
  }

  private updateDefaultAccount() {
    const {defaultAccountNumber} = this.state.data;

    const defaultAccountName = this.state.data.AccountNumbers?.find(
      (item: any) => item.accountid == defaultAccountNumber,
    )?.['nickname'];
    const user = {
      ...this.context.user,
      defaultAccountNumber,
      defaultAccountName,
    };
    // console.log('defaultAccountName', defaultAccountName);
    this.context.setUser(user);
    this.setToken(user);
    this.navigateTo('HomeScreen', {update: true});
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }
}
