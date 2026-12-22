import React from 'react';
import {ActivityIndicator, Alert} from 'react-native';
import {WebView} from 'react-native-webview';
import {ERROR_MESSAGE} from '../../../business/constants/ErrorMessages';

import UserContext from '../../../context/UserContext';
import {ApiService} from '../../../core/api/ApiService';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {AppConstant} from '../../../core/constants/AppConstants';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../core/theme/Colors';
import {Text, View} from '../../../core/theme/Themed';

interface screenDataModel extends ScreenDataModel {
  showPayment?: boolean;
  url?: string;
}

export class PayScreen extends BaseScreenComponentOnMount<screenDataModel> {
  apiService: ApiService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  webref: any;
  constructor(props: any) {
    super(props);
    this.apiService = new ApiService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getPaymentOption();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={{flex: 1, width: '100%'}}>
        {this.state.routeData.showPayment
          ? this.showPaymentButton()
          : this.renderPaymentView()}
      </View>
    );
  }

  private renderPaymentView(): React.ReactNode {
    // console.log('renderPaymentView', this.context.user);
    const run = `
    setTimeout(function() { 
        if(document.URL.indexOf("BillDeskPaymentResponse") != -1){
           window.ReactNativeWebView.postMessage(document.body.innerText)
        } 
    }, 500);        
    true;
  `;

    return (
      <WebView
        ref={r => (this.webref = r)}
        source={{uri: this.state.data?.url || ''}}
        startInLoadingState={true}
        onNavigationStateChange={navState => {
          // console.log('navState', navState);
        }}
        onMessage={event => {
          const url = event.nativeEvent.data;
          if (url) {
            // console.log('onMessage', url);
            const urlString = url.split('|');
            // console.log(urlString);
            this.navigateTo('TransactionDetailsScreen', {
              billNumber: this.props.route.params.billNumber,
              userBillNumber: this.props.route.params.userBillNumber,
              billAmount: urlString[4],
              mescomTransactionNumber: urlString[1],
              paymentTransactionNumber: urlString[2],
              transactionDate: urlString[13],
              transactionStatusCode: urlString[14],
              transactionStatusDescription: urlString[24],
              chargeType: urlString[19],
              accountId: this.props.route.params.accountId,
              guest: this.props.route.params.guest,
              group: urlString[22] == 'GROUP',
              groupTransactionId: urlString[16],
              groupTransactionIds: this.props.route.params.accountIds,
              isAuth: !!this.context.user,
              meterType: urlString[26],
              transactionToken: urlString[27],
            });
          }
        }}
        renderLoading={() => (
          <ActivityIndicator
            color={ColorTheme.BLUE}
            size="large"
            style={{flex: 1}}
          />
        )}
        javaScriptEnabled={true}
        injectedJavaScript={run}
      />
    );
  }

  private showPaymentButton(): React.ReactNode {
    return (
      <View>
        <Text>Loading...</Text>
      </View>
    );
  }

  private getPaymentOption() {
    const {group} = this.props.route.params;
    let request = {};
    let apiURL = 'BillDeskPaymentRequest';
    if (group) {
      apiURL = AppConstant.apiEndpoint + 'API/BillDeskPaymentRequest';
      request = {
        usermobileno: this.props.route.params.phoneNumber,
        trxamount: this.props.route.params.totalAmount,
        amounts: this.props.route.params.amounts,
        accountids: this.props.route.params.accountIds,
        billids: this.props.route.params.billIds,
        group: true,
      };
    } else {
      request = {
        usermobileno: this.props.route.params.phoneNumber,
        useremailid: this.props.route.params.emailId,
        trxamount: this.props.route.params.billAmount,
        ref_accountid: this.props.route.params.accountId,
        billno: this.props.route.params.billNumber,
        guest: this.props.route.params.guest,
        chargetype: this.props.route.params.chargeType,
        meterType: 'POSTPAID',
        // meterType: this.props.route.params.meterType || 'POSTPAID',
      };
    }
    // console.log(this.state)
    return this.apiService.post(apiURL, request, null, null, group).then(
      (response: any) => {
        // console.log('BillDeskPaymentRequest', response);
        if (response.error || !response.requrl) {
          Alert.alert(
            'Payment Failed',
            response.message || ERROR_MESSAGE.PAYMENT_FAILURE,
            [
              {
                text: 'CANCEL',
                onPress: () => {
                  this.props.navigation.goBack();
                },
                style: 'cancel',
              },
            ],
          );
        } else {
          this.updateStateData({
            showPayment: false,
            url: encodeURI(response.requrl),
          });
        }
      },
      error => {
        // console.log('BillDeskPaymentRequest Error', error);

        Alert.alert(
          'Payment Failed',
          error.message || ERROR_MESSAGE.PAYMENT_FAILURE,
          [
            {
              text: 'CANCEL',
              onPress: () => {
                this.props.navigation.goBack();
              },
              style: 'cancel',
            },
          ],
        );
      },
    );
  }
}
