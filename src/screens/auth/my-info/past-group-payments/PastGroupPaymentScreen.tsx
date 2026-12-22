import React from 'react';
import {Alert, FlatList, SafeAreaView} from 'react-native';

import UserContext from '../../../../context/UserContext';

import {Styles} from './PastGroupPaymentScreenStyle';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {PaymentService} from '../../../../business/api/PaymentService';
import {ApiService} from '../../../../core/api/ApiService';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {ColorTheme} from '../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../core/theme/StyledText';
import {Geti18Name} from '../../../../i18n/i18n';
import {BaseScreenComponentNoFeedback} from '../../../../core/components/base-screen/BaseScreenComponentNoFeedback';

interface screenDataModel extends ScreenDataModel {
  transactions?: [];
}
export class PastGroupPaymentScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private paymentService: PaymentService;
  private apiService: ApiService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {transactions: []});
    this.paymentService = new PaymentService();
    this.apiService = new ApiService();
  }

  protected loadData(): Promise<any> {
    return this.getPastGroupPayments();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <View style={Styles.container}>{this.renderPastPayment()}</View>
      </SafeAreaView>
    );
  }

  private renderPastPayment(): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <FlatList
          data={this.state.data.transactions}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{marginTop: 5, paddingBottom: 10}}>
              {this.renderPayments(item)}
            </View>
          )}
          ListEmptyComponent={this.renderEmptyPastGroupPayment() as any}
        />
      </View>
    );
  }

  private renderPayments(item: any): React.ReactNode {
    const statusColor =
      item.paymentstatus == 'SUCCESS' ? ColorTheme.GREEN : ColorTheme.GRAY_DARK;
    return (
      <ShadowView style={Styles.BillListContainer}>
        {item.billno && (
          <View style={Styles.BillContainer}>
            <View style={{flex: 1}}>
              <Text type="T" style={{color: ColorTheme.BLUE}}>
                {Geti18Name('Bill.Bill Number')}
              </Text>
            </View>
            <View style={Styles.BillData}>
              <Text>{item.billno}</Text>
            </View>
          </View>
        )}
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('MESCOM') + ' ' + Geti18Name('Transaction Number')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.bescomtrxreferenceno}
            </Text>
          </View>
        </View>
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Bill.Billdesk') +
                ' ' +
                Geti18Name('Transaction Number')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text>{item.bdtrxreferenceno}</Text>
          </View>
        </View>
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Date')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text>{item.paymentdate}</Text>
          </View>
        </View>
        <View
          style={{
            flexGrow: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Status')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text style={{color: statusColor}}>{item.paymentstatus}</Text>
          </View>
        </View>

        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Amount')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text>Rs. {item.trxamount}</Text>
          </View>
        </View>
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}></View>
          <View style={{flex: 1, paddingLeft: 10}}>
            <TouchableOpacityButton
              textStyle={{color: ColorTheme.BLUE, fontSize: 14}}
              style={{
                backgroundColor: 'transparent',
                height: 30,
                maxWidth: 100,
                borderWidth: 1,
                borderColor: ColorTheme.BLUE,
              }}
              text={Geti18Name('Download')}
              onPress={() =>
                this.downloadTransaction(item)
              }></TouchableOpacityButton>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyPastGroupPayment(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          alignSelf: 'center',
          marginVertical: 10,
          width: '95%',
          borderRadius: 6,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>No transaction available</Text>
        </View>
      </ShadowView>
    );
  }

  private getPastGroupPayments() {
    const {defaultAccountNumber} = this.context.user;
    if (!defaultAccountNumber) {
      Alert.alert(
        Geti18Name('Note'),
        'No account exist. \n Please add account',
      );
    }

    const phoneNumber = this.context.user.CustomerData.phoneno;

    return this.paymentService
      .getPastGroupPayments(phoneNumber)
      .then((response: any) => {
        // console.log('getPastGroupPayments', response);
        if (response.Trnxdetails) {
          this.updateStateData({
            transactions: response.Trnxdetails,
          });
        }
      });
  }

  private downloadTransaction(item: any) {
    const url =
      this.apiService.apiEndpoint +
      `PaymentReceiptDownload/GenReceipt?AccId=${
        item.ref_accountid || 'NA'
      }&billid=${item.ref_userbillid || 0}&mescomtrnxno=${
        item.bescomtrxreferenceno
      }`;
    // console.log('PDFViewScreen URL:', url);
    this.navigateTo('Shared', {
      screen: 'PDFViewScreen',
      params: {
        url,
        name: Geti18Name('Payment Receipt'),
      },
    });
  }
}
