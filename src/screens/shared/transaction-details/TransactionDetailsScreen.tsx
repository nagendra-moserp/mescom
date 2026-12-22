import React from 'react';

import {
  TouchableOpacity,
  Image,
  Alert,
  BackHandler,
  ScrollView,
} from 'react-native';
import {AppImages} from '../../../assets/images/AppImages';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {AppConstant} from '../../../core/constants/AppConstants';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';

import {Styles} from './TransactionDetailsScreenStyle';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  transactionId?: string;
  transactionData?: any;
}
export class TransactionDetailsScreen extends BaseScreenComponentOnMount<screenDataModel> {
  constructor(props: any) {
    super(props);
    this.handleBackButtonClick = this.handleBackButtonClick.bind(this);
  }

  static navigationOptions = ({navigation, route}: any) => ({
    headerTitle: '',
    headerShown: true,
    headerStyle: {
      backgroundColor: ColorTheme.BLUE,
      elevation: null,
      shadowOpacity: 0.9,
    },
    headerTintColor: ColorTheme.WHITE,
    headerTitleStyle: {
      fontWeight: '500',
      fontSize: 22,
    },
    headerRight: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={() => {
            if (route.params.transactionStatusCode === '0300') {
              Alert.alert(
                'Transaction Successful',
                'Note: It may take sometime to update in your dashboard.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      return;
                    },
                    style: 'cancel',
                  },
                ],
              );
            }
            if (!route.params.isAuth) {
              navigation.navigate('UnAuth', {
                screen: 'Pay',
              });
            } else {
              navigation.navigate('HomeScreen', {update: true});
            }
          }}>
          <Text style={{color: ColorTheme.WHITE, paddingRight: 15}} type="L">
            {Geti18Name('Done')}
          </Text>
        </TouchableOpacity>
      </View>
    ),
    headerLeft: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          style={{paddingLeft: 15}}
          onPress={() => {
            // let screen = 'PayBillScreen';
            // if (route.params.group) {
            //     screen = 'GroupPayBillScreen';
            // }
            // navigation.navigate(screen);
            if (route.params.transactionStatusCode === '0300') {
              Alert.alert(
                'Transaction Successful',
                'Note: It may take sometime to update in your dashboard.',
                [
                  {
                    text: 'OK',
                    onPress: () => {
                      return;
                    },
                    style: 'cancel',
                  },
                ],
              );
            }
            if (!route.params.isAuth) {
              navigation.navigate('UnAuth', {
                screen: 'Pay',
              });
            } else {
              navigation.navigate('HomeScreen', {update: true});
            }
          }}>
          <Icon name="close" type="AntDesign" color={ColorTheme.WHITE}></Icon>
        </TouchableOpacity>
      </View>
    ),
  });

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView style={Styles.container}>
        {this.renderTransactions()}
      </ScrollView>
    );
  }

  protected setupDataOnMount(): void {
    BackHandler.addEventListener(
      'hardwareBackPress',
      this.handleBackButtonClick,
    );
    super.setupDataOnMount();
  }

  protected unloadComponent(): void {
    BackHandler.removeEventListener(
      'hardwareBackPress',
      this.handleBackButtonClick,
    );
  }

  private renderTransactions(): React.ReactNode {
    return (
      <View style={Styles.transactionContainer}>
        {this.renderTransaction()}
        <View style={{width: '100%', ...BaseStyle.BaseCenterAlignment}}>
          <TouchableOpacityButton
            text={Geti18Name('Download Receipt')}
            onPress={() => this.downloadTransaction()}></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private renderTransaction(): React.ReactNode {
    // console.log('renderTransaction', this.props.route.params);
    return (
      <View style={Styles.transactionData}>
        <ShadowView style={{marginBottom: 5}}>
          <View style={{alignItems: 'center', marginTop: 20}}>
            <Image style={Styles.logo} source={AppImages.logo} />
          </View>
          {this.getTransactionType()}
        </ShadowView>
        <ShadowView style={{paddingHorizontal: 10, paddingVertical: 10}}>
          <Text type="H" style={Styles.transactionHeader}>
            {Geti18Name('Transaction Details')}
          </Text>
          {this.props.route.params.group && (
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text> Number of Group Payment Account ID</Text>
              </View>
              <Text type="T">
                :{' '}
                {this.props.route.params.groupTransactionIds.split(',').length}
              </Text>
            </View>
          )}
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('MESCOM Transaction Reference Number')}</Text>
            </View>
            <Text type="T">
              : {this.props.route.params.mescomTransactionNumber}
            </Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Payment Mode')}</Text>
            </View>
            <Text type="T">: Online</Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Payment Gateway Reference Number')}</Text>
            </View>
            <Text type="T">
              : {this.props.route.params.paymentTransactionNumber}
            </Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Transaction Amount')}</Text>
            </View>
            <Text type="T">: {this.props.route.params.billAmount}</Text>
          </View>
          {this.props.route.params.transactionStatusCode != '0300' && (
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>{Geti18Name('Status of Transaction')}</Text>
              </View>
              <Text type="T">: {Geti18Name(this.getTransactionText())}</Text>
            </View>
          )}
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Purpose of Payment')}</Text>
            </View>
            <Text type="T">
              : {Geti18Name('Electricity Bill')}
              {this.props.route.params.chargeType == 'ASD' && ' (ASD)'}
            </Text>
          </View>
          <View style={Styles.transactionRowData}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Status Description')}</Text>
            </View>
            <Text type="T">
              : {this.props.route.params.transactionStatusDescription}
            </Text>
          </View>
          <View style={[Styles.transactionRowData, {borderBottomWidth: 0}]}>
            <View style={Styles.transactionLabelContainer}>
              <Text>{Geti18Name('Transaction Date and Time')}</Text>
            </View>
            <Text type="T">: {this.props.route.params.transactionDate}</Text>
          </View>
        </ShadowView>
      </View>
    );
  }

  private getSuccessNote() {
    return (
      <View
        style={[Styles.transactionTypeContainer, {paddingHorizontal: '10%'}]}>
        <View style={Styles.transactionTypeHeader}>
          <Text type="L" style={{color: 'green', marginRight: 5}}>
            {Geti18Name('Successful')}!
          </Text>
          <Icon name="checkcircleo" type="AntDesign" color="green"></Icon>
        </View>
        {this.getAccountDetails()}
        <Text style={{textAlign: 'center'}}>
          Your bill payment of {this.props.route.params.billAmount} is completed
          successfully.
        </Text>
      </View>
    );
  }

  private getFailureNote() {
    return (
      <View
        style={[Styles.transactionTypeContainer, {paddingHorizontal: '6%'}]}>
        <View style={Styles.transactionTypeHeader}>
          <Text type="L" style={{color: ColorTheme.RED, marginRight: 5}}>
            {Geti18Name('Failed')}
          </Text>
          <Icon
            name="error-outline"
            type="MaterialIcons"
            color={ColorTheme.RED}></Icon>
        </View>
        {this.getAccountDetails()}

        <Text style={{textAlign: 'center'}}>
          Your bill payment of {this.props.route.params.billAmount} has failed.
          Please try again after some time
        </Text>
      </View>
    );
  }

  private getPendingNote() {
    return (
      <View
        style={[Styles.transactionTypeContainer, {paddingHorizontal: '10%'}]}>
        <View style={Styles.transactionTypeHeader}>
          <Text type="L" style={{color: ColorTheme.YELLOW, marginRight: 5}}>
            {Geti18Name('Failed')}
          </Text>
          <Icon
            name="error-outline"
            type="MaterialIcons"
            color={ColorTheme.ORANGE}></Icon>
        </View>
        {this.getAccountDetails()}

        <Text style={{textAlign: 'center'}}>
          Your bill payment of {this.props.route.params.billAmount} is under
          process. Please wait for confirmation
        </Text>
      </View>
    );
  }

  private downloadTransaction() {
    let api = AppConstant.apiEndpoint;
    if (this.props.route.params.group) {
      api = AppConstant.apiEndpoint;
    }
    this.navigateTo('Shared', {
      screen: 'PDFViewScreen',
      params: {
        url:
          api +
          `PaymentReceiptDownload/GenReceipt?AccId=${
            this.props.route.params.accountId || 'NA'
          }&billid=${
            this.props.route.params.userBillNumber || 0
          }&mescomtrnxno=${this.props.route.params.mescomTransactionNumber}`,
        name: Geti18Name('Payment Receipt'),
      },
    });
  }

  private getTransactionType() {
    switch (this.props.route.params.transactionStatusCode) {
      case '0300':
        return this.getSuccessNote();
      case '0002':
        return this.getPendingNote();
      case '0399':
        return this.getFailureNote();
      case 'NA':
        return this.getFailureNote();
      case '0001':
        return this.getFailureNote();
    }
  }

  private getTransactionText() {
    switch (this.props.route.params.transactionStatusCode) {
      case '0300':
        return 'Successful';
      case '0002':
        return 'Pending';
      default:
        return 'Failed';
    }
  }

  private getAccountDetails() {
    return (
      <React.Fragment>
        {this.props.route.params.group && (
          <Text>
            {Geti18Name('Group Transaction ID')}:
            {this.props.route.params.groupTransactionId}
          </Text>
        )}
        {!this.props.route.params.group && (
          <Text>
            {Geti18Name('Account ID')}:{this.props.route.params.accountId}
          </Text>
        )}
      </React.Fragment>
    );
  }

  private handleBackButtonClick() {
    // console.log('handleBackButtonClick', this.props.route.params);
    if (this.props.route.params.transactionStatusCode === '0300') {
      Alert.alert(
        'Transaction Successful',
        'Note: It may take sometime to update in your dashboard.',
        [
          {
            text: 'OK',
            onPress: () => {
              return;
            },
            style: 'cancel',
          },
        ],
      );
    }

    if (!this.props.route.params.isAuth) {
      this.navigateTo('UnAuth', {
        screen: 'Pay',
      });
    } else {
      this.navigateTo('HomeScreen', {update: true});
    }
    return true;
  }
}
