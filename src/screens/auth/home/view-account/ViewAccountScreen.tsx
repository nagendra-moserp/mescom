import React from 'react';

import {Styles} from './ViewAccountScreenStyle';

import UserContext from '../../../../context/UserContext';
import {Alert} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {ScrollView} from 'react-native-gesture-handler';
import I18n from 'i18n-js';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {AccountService} from '../../../../business/api/AccountService';
import {
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {ColorTheme} from '../../../../core/theme/Colors';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../i18n/i18n';
import {BaseScreenComponentNoFeedback} from '../../../../core/components/base-screen/BaseScreenComponentNoFeedback';

interface screenDataModel extends ScreenDataModel {
  isEmailEditModalVisible?: boolean;
  isPhoneEditModalVisible?: boolean;
  phoneNumber?: string;
  email?: string;
}
export class ViewAccountScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private accountService: AccountService;
  private accountInfo: any;
  private searchResultView: boolean;
  constructor(props: any) {
    super(props, {
      isEmailEditModalVisible: false,
      isPhoneEditModalVisible: false,
      email: '',
      phoneNumber: '',
    });
    this.accountService = new AccountService();
    this.accountInfo = props.route.params.accountInfo;
    this.searchResultView = props.route.params.searchResultView;
  }

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <ScrollView style={Styles.billInfoContainer}>
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 10,
            }}>
            {this.renderPersonalDetail()}
            {this.renderAccountDetails()}
            {this.renderConnectionDetails()}
            {this.renderSubDivisionDetails()}
            {/* {this.renderEditableDetails()} */}
          </View>
        </ScrollView>
        {!this.searchResultView && (
          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              style={{backgroundColor: ColorTheme.RED}}
              text={Geti18Name('Remove Account')}
              disabled={this.state.inProgress}
              inProgress={this.state.inProgress}
              onPress={() => this.onRemoveAccount()}></TouchableOpacityButton>
            <TouchableOpacityButton
              style={{backgroundColor: ColorTheme.RED}}
              text={Geti18Name('Remove All Account')}
              disabled={this.state.inProgress}
              inProgress={this.state.inProgress}
              onPress={() =>
                this.onRemoveAllAccount()
              }></TouchableOpacityButton>
          </View>
        )}
      </View>
    );
  }

  private renderPersonalDetail() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Personal Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Name')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <Text type="T">{this.accountInfo?.MyData[0].name}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Phone Number')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].phonenumber}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Profile_Screen.Email')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <Text type="T">{this.accountInfo?.MyData[0].emailid || '-'}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Profile_Screen.DOB')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].dob || '  -'}</Text>
        </View>
      </ShadowView>
    );
  }

  private renderAccountDetails() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Bill.Account Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Account ID')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].accountid}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('RR Number')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].rrnumber}</Text>
        </View>
      </ShadowView>
    );
  }

  private renderConnectionDetails() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Bill.Connection Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Connected Load in KW')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].sanctionedloadkw}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Connected Load in HP')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].sanctionedloadHP}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Contract Demand in KVA')}</Text>
          </View>
          <Text type="T">
            : {this.accountInfo?.MyData[0].sanctionedloadKVA}
          </Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Connection Type')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].connectiontype}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Type of Supply')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].supplytype}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Tariff Plan')}</Text>
          </View>
          <Text type="T">: {this.accountInfo?.MyData[0].tariffplan}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Installed Date')}</Text>
          </View>
          <Text type="T">
            : {this.accountInfo?.MyData[0].meterinstalleddate}
          </Text>
        </View>
        {!!this.accountInfo?.UsrBillDetails?.length && (
          <View style={Styles.billRowData}>
            <View style={Styles.billLabelContainer}>
              <Text>{Geti18Name('Billing Date')}</Text>
            </View>
            <Text type="T">
              : {this.accountInfo?.UsrBillDetails[0].billdate}
            </Text>
          </View>
        )}
      </ShadowView>
    );
  }

  private renderSubDivisionDetails() {
    // console.log('this.accountInfo', this.accountInfo);

    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('My Sub Division Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('My Sub-Division')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <Text type="T">
              {this.accountInfo?.MyData[0].subdivisionaddress}
            </Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEditableDetails() {
    return (
      <React.Fragment>
        <View style={Styles.billData}>
          <View style={Styles.billRowEditData}>
            <View style={Styles.billLabelContainer}>
              <Text>Email</Text>
            </View>
            <View style={{flexGrow: 1}}>
              <Text type="T">: {this.accountInfo?.MyData[0].emailid}</Text>
            </View>
            <View
              style={{
                width: 30,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {/* <TouchableOpacity onPress={() => {
              this.onEditEmail()
            }}>
              <Icon type="AntDesign" name="edit" color={ColorTheme.GRAY_DARK} size={18} />
            </TouchableOpacity> */}
            </View>
          </View>
        </View>
        <View style={Styles.billData}>
          <View style={Styles.billRowEditData}>
            <View style={Styles.billLabelContainer}>
              <Text>DOB</Text>
            </View>
            <View style={{flexGrow: 1}}>
              <Text type="T">: {this.accountInfo?.MyData[0].dob}</Text>
            </View>
            <View
              style={{
                width: 30,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {/* <TouchableOpacity onPress={() => {
              this.onEditPhone()
            }}>
              <Icon type="AntDesign" name="edit" color={ColorTheme.GRAY_DARK} size={18} />
            </TouchableOpacity> */}
            </View>
          </View>
        </View>
      </React.Fragment>
    );
  }

  private onRemoveAccount() {
    Alert.alert(
      'Remove Account',
      `Would you like to remove account - ${this.accountInfo?.MyData[0].accountid}`,
      [
        {
          text: 'CANCEL',
          style: 'cancel',
        },
        {
          text: 'REMOVE',
          onPress: () => {
            this.removeAccount();
          },
        },
      ],
    );
  }

  private onRemoveAllAccount() {
    Alert.alert('Remove All Accounts', `Would you like to all accounts ?`, [
      {
        text: 'CANCEL',
        style: 'cancel',
      },
      {
        text: 'REMOVE ALL',
        onPress: () => {
          this.removeAllAccount();
        },
      },
    ]);
  }

  private removeAccount() {
    const customerData = this.context.user.CustomerData;
    let request = {
      accountid: this.accountInfo?.MyData[0].accountid,
      phonenumber: customerData.phoneno,
    };
    this.setState({inProgress: true});
    this.accountService.removeAccount(request).then((response: any) => {
      this.setState({inProgress: false});
      if (!response || response.error) {
        Alert.alert(
          'Account Remove Failed',
          response?.message || ERROR_MESSAGE.SERVICE_ERROR,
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
                this.removeAccount();
              },
            },
          ],
        );
      } else {
        let user = this.context.user;
        user.defaultAccountName = '';
        user.defaultAccountNumber = '';
        this.context.setUser(user);
        this.setToken(user);
        this.navigateTo('HomeScreen', {update: true});
      }
    });
  }

  private removeAllAccount() {
    const customerData = this.context.user.CustomerData;
    this.setState({inProgress: true});
    this.accountService
      .removeAllAccount(customerData.phoneno)
      .then((response: any) => {
        this.setState({inProgress: false});
        // console.log('removeAllAccount', response);
        if (!response || response.error) {
          Alert.alert(
            'Remove All Account Failed',
            response?.message || ERROR_MESSAGE.SERVICE_ERROR,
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
                  this.removeAllAccount();
                },
              },
            ],
          );
        } else {
          // Alert.alert('Account Remove Success', response.message)
          let user = this.context.user;
          user.defaultAccountName = '';
          user.defaultAccountNumber = '';
          this.context.setUser(user);
          this.setToken(user);
          // this.props.navigation.goBack()
          this.navigateTo('HomeScreen', {update: true});
        }
      });
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }
}
