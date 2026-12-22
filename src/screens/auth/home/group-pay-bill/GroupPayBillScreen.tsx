import React from 'react';

import {
  TouchableOpacity,
  TouchableOpacityButton,
  Text,
  ShadowView,
  CheckBox,
  TextInput,
  View,
} from '../../../../core/theme/Themed';
import {Styles} from './GroupPayBillScreenStyle';
import {Alert, KeyboardAvoidingView} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import I18n from 'i18n-js';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {PaymentService} from '../../../../business/api/PaymentService';
import {Modal} from '../../../../core/components/modal/ModalComponent';
import {ColorTheme} from '../../../../core/theme/Colors';
import {Geti18Name} from '../../../../i18n/i18n';
import {AccountService} from '../../../../business/api/AccountService';

interface screenDataModel extends ScreenDataModel {
  phoneNumber?: string;
  isConvenienceFeesModalShown?: boolean;
  totalAmount?: number;
  allSelect?: boolean;
  accounts?: Array<{
    accountid: string;
    nickname: string;
    outstandingamount: string;
    otherOutstandingAmount: string;
    paymentduedate: string;
    rrnumber: string;
    selected: boolean;
    billid: string;
  }>;
}
export class GroupPayBillScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private paymentService: PaymentService;
  private accountService: AccountService;

  constructor(props: any) {
    super(props, {
      isConvenienceFeesModalShown: false,
      totalAmount: 0,
    });
    this.paymentService = new PaymentService();
    this.accountService = new AccountService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getGroupPaymentInformation();
  }

  protected renderScreen(): React.ReactNode {
    const {accounts, allSelect} = this.state.data;

    return (
      //   <KeyboardAvoidingView behavior="position" style={{flex: 1}}>
      <ScrollView>
        <View style={Styles.container}>
          <Text type="H" style={Styles.billHeader}>
            {Geti18Name('Details')}
          </Text>
          {this.renderConvenienceFeesModal()}

          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: 10,
              paddingTop: 5,
            }}>
            <Text style={{flex: 1}}>
              {Geti18Name('Total Number of Installations')}
            </Text>
            <Text style={{flex: 1}}>
              :{this.state.data.accounts?.filter(item => item.selected).length}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              paddingHorizontal: 10,
            }}>
            <Text style={{flex: 1}}>{Geti18Name('Total Amount')}</Text>
            <Text style={{flex: 1}}>: {this.state.data.totalAmount}</Text>
          </View>
          <View
            style={{
              paddingHorizontal: 10,
              paddingTop: 5,
              paddingBottom: 10,
            }}>
            <Text>*Note:</Text>
            <Text>- Please select minimum of two installations.</Text>
            <Text>- Payment value can not be zero for selected account.</Text>
          </View>
          {/* Header */}
          <View
            style={{
              width: '100%',
              alignItems: 'center',
              flexDirection: 'row',
            }}>
            <View
              style={{
                paddingHorizontal: 10,
                marginRight: 5,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Text type="T">{Geti18Name('Select')}</Text>
              <CheckBox
                onPress={() => this.onAllAccountSelect()}
                selected={allSelect as boolean}></CheckBox>
            </View>

            <View style={Styles.billRowData}>
              <Text type="T">{Geti18Name('Add_Account_Screen.Nickname')}</Text>
              <Text>{Geti18Name('Account ID')}</Text>
            </View>
            <View style={Styles.billRowData}>
              <Text type="T">{Geti18Name('Amount')}</Text>
            </View>
          </View>

          {accounts &&
            accounts.map((item: any, index) => (
              <View
                key={index}
                style={{
                  marginTop: 2,
                  paddingLeft: 5,
                }}>
                {this.renderBillDetails(item, index)}
              </View>
            ))}

          <View
            style={{
              width: '100%',
              paddingHorizontal: 20,
              paddingVertical: 10,
            }}>
            <TouchableOpacity
              onPress={() =>
                this.updateStateData({
                  isConvenienceFeesModalShown: true,
                })
              }>
              <Text
                style={{
                  color: ColorTheme.BLUE,
                  textDecorationLine: 'underline',
                }}>
                {Geti18Name('Bill.Convenience Fees')}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              text={
                Geti18Name('Bill.Pay') +
                ' ' +
                (this.state.data.totalAmount || '')
              }
              // disabled={Number(this.state.data.totalAmount) <= 0}
              disabled={this.isContinueDisabled()}
              onPress={() => this.onContinue()}></TouchableOpacityButton>
          </View>
        </View>
      </ScrollView>
      //   </KeyboardAvoidingView>
    );
  }

  private renderBillDetails(account: any, index: number) {
    return (
      <ShadowView
        style={{
          marginVertical: 5,
          marginHorizontal: 5,
          paddingVertical: 10,
        }}>
        <TouchableOpacity
          style={{
            width: '100%',
            alignItems: 'center',
            flexDirection: 'row',
          }}
          onPress={() => this.onAccountSelect(account)}>
          <View style={{paddingHorizontal: 10, marginRight: 15}}>
            <CheckBox
              onPress={() => this.onAccountSelect(account)}
              selected={account.selected as boolean}></CheckBox>
          </View>

          <View style={Styles.billRowData}>
            <Text type="T">{account.nickname}</Text>
            <Text>{account.accountid}</Text>
          </View>
          <View style={Styles.billRowData}>
            {!account.selected && (
              <Text type="T">{account.outstandingamount}</Text>
            )}
            {account.selected && (
              <TextInput
                style={[{letterSpacing: 3}]}
                maxLength={10}
                keyboardType={'number-pad'}
                placeholder={Geti18Name('Amount')}
                autoFocus={false}
                regex={/^[0-9]+$/}
                editable={account.selected}
                value={account.otherOutstandingAmount.toString()}
                onChangeText={outstandingamount => {
                  if (
                    /^[0-9]+$/.test(outstandingamount) ||
                    !outstandingamount
                  ) {
                    const value = Number(outstandingamount);
                    // console.log(
                    //     'outstandingamount',
                    //     Number(outstandingamount)
                    // )

                    // Alert.alert(outstandingamount);

                    let accounts = this.state.data.accounts;
                    let account = (accounts as any)[index];

                    // account.outstandingamount = isNaN(value) ? 0 : value;
                    account.otherOutstandingAmount = isNaN(value) ? 0 : value;
                    (accounts as any)[index] = account;

                    let totalAmount = accounts?.reduce((acc, item) => {
                      if (item.selected) {
                        acc += Number(item.otherOutstandingAmount);
                      }
                      return acc;
                    }, 0);

                    this.updateStateData({
                      accounts,
                      totalAmount,
                    });
                  }
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private onContinue() {
    let accountIds: Array<string> = [],
      billIds: Array<string> = [],
      outstandingAmounts: Array<string> = [];

    const invalidPayIndex: any = this.state.data.accounts?.findIndex(
      item =>
        Number(item.outstandingamount) > 0 &&
        Number(item.otherOutstandingAmount) < Number(item.outstandingamount),
    );
    if (invalidPayIndex != -1) {
      let {accounts, totalAmount}: any = this.state.data;
      totalAmount +=
        accounts[invalidPayIndex].outstandingamount -
        accounts[invalidPayIndex].otherOutstandingAmount;
      accounts[invalidPayIndex].otherOutstandingAmount =
        accounts[invalidPayIndex].outstandingamount;
      this.updateStateData({
        accounts,
        totalAmount,
      });
      Alert.alert(Geti18Name('Note'), Geti18Name('OutstandingBillPayNote'));
      return;
    }
    this.state.data.accounts?.forEach(item => {
      if (item.selected && Number(item.otherOutstandingAmount) > 0) {
        accountIds.push(item.accountid);
        billIds.push(item.billid);
        outstandingAmounts.push(item.otherOutstandingAmount);
      }
    });
    this.props.navigation.navigate('Shared', {
      screen: 'PayScreen',
      params: {
        phoneNumber: this.props.route.params.phoneNumber,
        // emailId: this.state.data.emailId,
        accountIds: accountIds.join(','),
        billIds: billIds.join(','),
        amounts: outstandingAmounts.join(','),
        group: true,
        totalAmount: this.state.data.totalAmount,
      },
    });
  }

  private onAccountSelect(account: any) {
    {
      const accounts = this.state.data.accounts;
      let totalAmount = 0;
      const accountsMatch = accounts?.map(item => {
        if (item.accountid == account.accountid) {
          item.selected = !item.selected;
          item.otherOutstandingAmount = item.outstandingamount;
        }
        if (item.selected) {
          totalAmount += Number(item.otherOutstandingAmount);
        }
        return item;
      });
      this.updateStateData({
        accounts: accountsMatch as any,
        totalAmount,
      });
    }
  }

  private onAllAccountSelect() {
    {
      const {accounts, allSelect} = this.state.data;
      let totalAmount = 0;

      const accountsMatch = accounts?.map(item => {
        item.selected = !allSelect;
        if (item.selected) {
          totalAmount += Number(item.otherOutstandingAmount);
        }
        return item;
      });
      this.updateStateData({
        accounts: accountsMatch as any,
        totalAmount,
        allSelect: !allSelect,
      });
    }
  }

  private renderConvenienceFeesModal(): React.ReactNode {
    return (
      <Modal
        visible={this.state.data.isConvenienceFeesModalShown}
        callback={() => {
          this.updateStateData({
            isConvenienceFeesModalShown: false,
          });
        }}>
        <Text type="H" style={Styles.transactionHeader}>
          {Geti18Name('Bill.Convenience Fees')}
        </Text>
        <ScrollView>
          <ShadowView
            style={{
              paddingHorizontal: 10,
              marginTop: 10,
              marginVertical: 20,
              marginHorizontal: 10,
            }}>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>RuPay Debit Card</Text>
              </View>
              <Text>: NIL Charge</Text>
            </View>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>UPI</Text>
              </View>
              <Text>: NIL Charge</Text>
            </View>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>Debit Card (Visa /Master)</Text>
              </View>
              <View>
                <Text>: </Text>
              </View>
              <View style={{maxWidth: 130}}>
                <Text>
                  For transaction amount Rs 0.00 to Rs 2000.00: NIL Charges
                </Text>
                <Text>
                  For transaction amount Rs 2000.01 and above: 0.80% of the
                  transaction amount + applicable Total GST
                </Text>
              </View>
            </View>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>Credit Card ( Visa / Master/ Amex)</Text>
              </View>
              <View>
                <Text>: </Text>
              </View>
              <View style={{maxWidth: 130}}>
                <Text>
                  0.80% of the transaction amount + applicable Total GST
                </Text>
              </View>
            </View>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>Internet Banking</Text>
              </View>

              <View>
                <Text>: </Text>
              </View>
              <View style={{maxWidth: 130}}>
                <Text>
                  Rs 5.00 per transaction + applicable Total GST - for banks
                  SBI/ Standard charted/ HDFC/ ICICI/ Kotak/ Yes bank
                </Text>
                <Text>
                  Rs 3.00 per transaction + applicable Total GST - for other
                  banks
                </Text>
              </View>
            </View>
            <View style={Styles.transactionRowData}>
              <View style={Styles.transactionLabelContainer}>
                <Text>Wallets & Cash cards</Text>
              </View>
              <View>
                <Text>: </Text>
              </View>
              <View style={{maxWidth: 130}}>
                <Text>
                  1.00% of the transaction amount + applicable Total GST
                </Text>
              </View>
            </View>
            <View
              style={[
                Styles.transactionRowData,
                {
                  paddingHorizontal: 10,
                },
              ]}>
              <Text style={{textAlign: 'justify'}}>
                Please note that the based on the payment method used by you,
                the total amount that will be charged to your bank/card account
                will be the bill amount plus the applicable Convenience Fee as
                shown above.
              </Text>
            </View>
          </ShadowView>

          <View
            style={{
              width: '100%',
              alignItems: 'center',
              paddingBottom: 10,
            }}>
            {/* <TouchableOpacityButton
                        text={'Close'}
                        style={{ width: 280 }}
                        onPress={() => {
                            this.updateStateData({
                                isConvenienceFeesModalShown: false,
                            });
                        }}

                        
                    ></TouchableOpacityButton> */}
            <TouchableOpacity
              style={{
                width: 280,
                height: 40,
                backgroundColor: ColorTheme.BLUE,
                borderRadius: 6,
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onPress={() => {
                this.updateStateData({
                  isConvenienceFeesModalShown: false,
                });
              }}>
              <Text type="L" style={{color: ColorTheme.WHITE}}>
                {Geti18Name('Close')}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </Modal>
    );
  }

  private getGroupPaymentInformation() {
    this.setState({
      screenLoading: true,
    });
    return this.paymentService
      .getGroupPaymentInformation(this.props.route.params.phoneNumber)
      .then((response: any) => {
        // console.log('getGroupPaymentInformation', response);
        if (response.waitflag) {
          Alert.alert(Geti18Name('Note'), response.message);
          this.navigateTo('HomeScreen');
        } else if (response.connectionIdMappingRequired) {
          Alert.alert(Geti18Name('Attention') + '!', response.message, [
            {
              text: Geti18Name('Disagree'),
              onPress: () => {
                this.navigateTo('HomeScreen');
              },
            },
            {
              text: Geti18Name('Agree'),
              onPress: () => {
                return this.confirmNewAccountIDMapping(
                  this.props.route.params.phoneNumber,
                );
              },
            },
          ]);

          return;
        }

        if (response.error) {
          Alert.alert(Geti18Name('Note'), response.message);
          this.navigateTo('HomeScreen');
        }

        let accounts = response.AccountIDs;
        if (accounts && accounts.length) {
          accounts?.map((item: any) => {
            const amount =
              item.outstandingamount < 0
                ? 0
                : Number(item.outstandingamount).toFixed();

            item.outstandingamount = amount;
            item.otherOutstandingAmount = amount;

            return item;
          });
        }
        this.setState({
          screenLoading: false,
        });
        this.updateStateData({accounts});
      });
  }

  private confirmNewAccountIDMapping(phonenumber: string) {
    this.setState({
      screenLoading: true,
    });
    this.accountService
      .confirmNewAccountIDMapping({
        connectionid: 'NA',
        accountid: 'NA',
        phone: phonenumber,
        group: true,
      })
      .then(response => {
        // console.log('confirmNewAccountIDMapping', response);
        return this.getGroupPaymentInformation();
      });
  }

  private isContinueDisabled(): boolean {
    const {accounts} = this.state.data;
    if (!accounts || !accounts.length) {
      return true;
    }
    const accountList = accounts.filter(item => item.selected);
    const account = accountList.find(
      item => Number(item.otherOutstandingAmount) <= 0,
    );
    return accountList.length < 2 || !!account;
  }
}
