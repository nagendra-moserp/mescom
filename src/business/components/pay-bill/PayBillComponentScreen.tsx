import React from 'react';

import {Styles} from './PayBillComponentScreenStyle';
import UserContext from '../../../context/UserContext';
import {Alert, KeyboardAvoidingView} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';

import I18n from 'i18n-js';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {
  ShadowView,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {Modal} from '../../../core/components/modal/ModalComponent';
import {Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  name?: string;
  RRNumber?: string;
  tariffPlan?: string;
  phoneNumber?: string;
  accountPhoneNumber?: string;
  emailId?: string;
  premiseAddress?: string;
  billNumber?: string;
  outstandingAmount?: string;
  dueDate?: string;
  billType?: 'BILL' | 'OTHER';
  otherBillAmount?: string;
  userBillNumber?: string;
  guest?: boolean;
  chargeType?: boolean;
  isConvenienceFeesModalShown?: boolean;
}
export class PayBillComponentScreen extends BaseScreenComponent<screenDataModel> {
  constructor(props: any) {
    const {
      accountId,
      name,
      phoneNumber,
      premiseAddress,
      emailId,
      dueDate,
      RRNumber,
      tariffPlan,
      accountPhoneNumber,
      outstandingAmount,
      billNumber,
      userBillNumber,
      guest,
      chargeType,
    } = props.route.params;
    super(props, {
      accountId,
      name,
      phoneNumber,
      premiseAddress,
      emailId,
      dueDate,
      RRNumber,
      tariffPlan,
      accountPhoneNumber,
      billNumber,
      outstandingAmount: outstandingAmount || 0,
      userBillNumber,
      otherBillAmount:
        outstandingAmount && outstandingAmount > 0 ? outstandingAmount : 0,
      guest,
      chargeType,
      isConvenienceFeesModalShown: false,
    });
  }
  static contextType = UserContext;

  protected renderScreen(): React.ReactNode {
    return (
      <KeyboardAvoidingView behavior="position" style={{flex: 1}}>
        <View style={Styles.container}>
          {this.renderBillDetails()}
          {this.renderConvenienceFeesModal()}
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
                * {Geti18Name('Bill.Convenience Fees')}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              text={Geti18Name('Continue')}
              disabled={Number(this.state.data.otherBillAmount) <= 0}
              onPress={() => this.onContinue()}></TouchableOpacityButton>
          </View>
        </View>
      </KeyboardAvoidingView>
    );
  }

  private renderBillDetails() {
    return (
      <View style={{width: '100%', paddingHorizontal: 20}}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Details')}
        </Text>

        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Account ID')}</Text>
          </View>
          <Text type="T">: {this.state.data.accountId}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('RR Number')}</Text>
          </View>
          <Text type="T">: {this.state.data.RRNumber}</Text>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Name')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <Text type="T">{this.state.data.name}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Premises Address')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <Text type="T">{this.state.data.premiseAddress}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Tariff Plan')}</Text>
          </View>
          <Text type="T">: {this.state.data.tariffPlan}</Text>
        </View>
        {/* <View style={Styles.billRowData}>
        <View style={Styles.billLabelContainer}><Text>Email Id</Text></View><Text type="T">: {this.state.data.emailId || '-'}</Text>
      </View>
      <View style={Styles.billRowData}>
        <View style={Styles.billLabelContainer}><Text>Phone Number</Text></View><Text type="T">: {this.state.data.accountPhoneNumber || '-'}</Text>
      </View> */}
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>
              {Geti18Name('Bill.Outstanding Amount')}{' '}
              {this.state.data.chargeType && '( ASD )'}
            </Text>
          </View>
          <Text type="T">: {this.state.data.outstandingAmount}</Text>
        </View>
        {!this.state.data.chargeType && (
          <View style={Styles.billRowData}>
            <View style={Styles.billLabelContainer}>
              <Text>{Geti18Name('Bill.Due Date')}</Text>
            </View>
            <Text type="T">: {this.state.data.dueDate || '-'}</Text>
          </View>
        )}
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Amount')}</Text>
          </View>
          <View>
            <Text>:</Text>
          </View>
          <View style={{width: '60%', paddingLeft: 10}}>
            <TextInput
              style={[{letterSpacing: 3}]}
              maxLength={10}
              keyboardType={'numeric'}
              placeholder={Geti18Name('Amount')}
              autoFocus={false}
              regex={/^\d+$/}
              value={
                Number(this.state.data.otherBillAmount)
                  ? this.state.data.otherBillAmount?.toString()
                  : ''
              }
              onChangeText={otherBillAmount =>
                this.updateStateData({otherBillAmount})
              }
            />
          </View>
        </View>
      </View>
    );
  }

  private onContinue() {
    const outstandingAmount = Number(this.state.data.outstandingAmount);
    if (outstandingAmount > 0) {
      if (Number(this.state.data.otherBillAmount) < outstandingAmount) {
        this.updateStateData({otherBillAmount: outstandingAmount.toString()});
        Alert.alert(Geti18Name('Note'), Geti18Name('OutstandingBillPayNote'));
        return;
      }
    }
    this.props.navigation.navigate('Shared', {
      screen: 'PayScreen',
      params: {
        phoneNumber: this.state.data.phoneNumber,
        emailId: this.state.data.emailId,
        billAmount: this.state.data.otherBillAmount,
        accountId: this.state.data.accountId,
        billNumber: this.state.data.billNumber,
        userBillNumber: this.state.data.userBillNumber,
        guest: this.props.route.params.guest || 'false',
        chargeType: this.state.data.chargeType ? 'ASD' : 'BILL',
      },
    });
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
}
