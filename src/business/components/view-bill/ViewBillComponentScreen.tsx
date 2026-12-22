import React from 'react';

import {Styles} from './ViewBillComponentScreenStyle';
import UserContext from '../../../context/UserContext';
import {Alert, ScrollView} from 'react-native';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BillService} from '../../api/BillService';
import {ERROR_MESSAGE} from '../../constants/ErrorMessages';
import {
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {BaseScreenComponentNoFeedback} from '../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {AppConstant} from '../../../core/constants/AppConstants';
import {Geti18Name} from '../../../i18n/i18n';

interface userBillData {
  MyData: Array<{
    accountid: string;
    billcycle: string;
    circle: string;
    connectiontype: string;
    emailid: null;
    latitude: string;
    longitude: string;
    meterinstalleddate: string;
    metertype: null;
    name: string;
    phonenumber: string;
    premiseinfo: string;
    rrnumber: string;
    sanctioned_load_hp: null;
    sanctioned_load_kw: string;
    sanctionedload: string;
    sanctionedloadHP: string;
    sanctionedloadKVA: string;
    sanctionedloadkw: string;
    subdivisionaddress: string;
    subdivisioncode: string;
    subdivisionoffice: string;
    supplytype: string;
    tariffplan: string;
    currentbalance: string;
  }>;
  Pgrs_code: string;
  Subdivision_code: string;
  Subdivision_name: string;
  UsrBillDetails: Array<{
    acctype: string;
    arrears: string;
    average: string;
    billdate: string;
    billingperiod: string;
    billno: string;
    billpaystatus: null;
    consumption: string;
    credits: string;
    currentbillamount: number;
    dob: null;
    emailid: null;
    energycharges: string;
    excessmdpenalty: string;
    fac: string;
    fixedcharges: string;
    goksubcidy: string;
    interest: string;
    lastbilldate: null;
    lastbillid: null;
    meterconstant: string;
    monthlybillcycle: null;
    others: string;
    paymentduedate: string;
    pfpenalty: string;
    pgrs_code: string;
    presentreading: string;
    previousreading: string;
    rebates: string;
    recordedmd: string;
    recordedpf: string;
    ref_accountid: string;
    section_name: null;
    sectioncode: string;
    subdivision_name: string;
    subdivisioncode: string;
    tax: string;
    todcharges: string;
    userbillid: string;
    userid: string;
    viewbillreadingdate: string;
    netpayable: string;
  }>;
}

interface screenDataModel extends ScreenDataModel {
  outstandingAmount?: string;
}
export class ViewBillComponentScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private billService: BillService;
  private billData: userBillData | null;
  private meterType: 'PREPAID' | 'POSTPAID' = 'POSTPAID';
  constructor(props: any) {
    const {outstandingAmount} = props.route.params;
    super(props, {outstandingAmount});
    this.billService = new BillService();
    this.billData = null;
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected loadData(): Promise<any> {
    return this.getBillDetails().then(response => {
      // console.log('getBillDetails', response);
      if (!response || response.error) {
        this.props.navigation.goBack();
        Alert.alert(
          'Account Add Failed',
          response?.message || ERROR_MESSAGE.VIEW_BILL_FAILURE,
        );
      } else {
        this.billData = response;
        let {metertype, tariffplan} = response?.MyData[0];
        if (
          metertype === 'PREPAID' ||
          tariffplan === 'LT-7(a)Pre Paid' ||
          tariffplan === '1LT7A'
        ) {
          this.meterType = 'PREPAID';
        }
      }
    });
  }

  protected renderScreen(): React.ReactNode {
    const {isPastBill} = this.props.route.params;
    // console.log(this.props.route);
    return (
      <View style={Styles.container}>
        <ScrollView style={Styles.billInfoContainer}>
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 10,
            }}>
            {this.renderAccountDetails()}
            {/* {this.getPersonalDetails()} */}
            {this.renderBillingDetails()}
            {this.renderConnectionDetails()}
            {this.renderConsumptionDetails()}
            {this.renderAdditionalDetails()}
          </View>
        </ScrollView>
        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            text={Geti18Name('Bill.Pay')}
            disabled={isPastBill}
            onPress={() => this.onPayBill()}></TouchableOpacityButton>
        </View>
      </View>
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
            <Text>{Geti18Name('Name')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T" style={{textAlign: 'right'}}>
              {this.billData?.MyData[0].name}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Account ID')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T"> {this.billData?.MyData[0].accountid}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('RR Number')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T"> {this.billData?.MyData[0].rrnumber}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Email Id')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].emailid}</Text>
          </View>
        </View>
        <View style={[Styles.billRowData, {borderBottomWidth: 0}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Phone Number')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].phonenumber}</Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderBillingDetails() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Bill.Billing Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Bill Number')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.UsrBillDetails[0].billno}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Billing Period')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 6,
              alignItems: 'flex-end',
            }}>
            <Text type="T" style={{textAlign: 'right'}}>
              {this.billData?.UsrBillDetails[0].billingperiod}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Bill Date')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.UsrBillDetails[0].billdate}</Text>
          </View>
        </View>
        <View style={[Styles.billRowData, {borderBottomWidth: 0}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Due Date')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {this.billData?.UsrBillDetails[0].paymentduedate}
            </Text>
          </View>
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
            <Text>{Geti18Name('Bill.Sanctioned Load in KW')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].sanctionedloadkw}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Sanctioned Load in HP')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].sanctionedloadHP}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Contract Demand in KVA')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].sanctionedloadKVA}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Connection Type')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].connectiontype}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Type of Supply')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].supplytype}</Text>
          </View>
        </View>
        <View style={[Styles.billRowData, {borderBottomWidth: 0}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Tariff Plan')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.MyData[0].tariffplan}</Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderConsumptionDetails() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Bill.Consumption Details')}
        </Text>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Previous Reading')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {this.billData?.UsrBillDetails[0].previousreading}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Present Reading')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {this.billData?.UsrBillDetails[0].presentreading}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Constant')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {this.billData?.UsrBillDetails[0].meterconstant}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Consumption')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.UsrBillDetails[0].consumption}</Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Average')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.UsrBillDetails[0].average}</Text>
          </View>
        </View>
        <View style={[Styles.billRowData, {borderBottomWidth: 0}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Recorded MD')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">{this.billData?.UsrBillDetails[0].recordedmd}</Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderAdditionalDetails() {
    return (
      <ShadowView style={Styles.billData}>
        <Text type="H" style={Styles.billHeader}>
          {Geti18Name('Bill.Charges')}
        </Text>
        <View style={[Styles.billRowData, {flex: 1}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Fixed Charges')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text>
              {Number(this.billData?.UsrBillDetails[0].fixedcharges).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Energy Charges')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].energycharges).toFixed(
                2,
              )}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.FAC')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].fac).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Rebates, TOD Charges')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].rebates).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.PF Penalty')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].pfpenalty).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Ex MD Penalty')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].excessmdpenalty).toFixed(
                2,
              )}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Interest')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].interest).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Others')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].others).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Tax')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].tax).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text style={{fontWeight: 'bold'}}>
              {Geti18Name('Bill.Current Bill Amount')}
            </Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text style={{fontWeight: 'bold'}}>
              {Number(
                this.billData?.UsrBillDetails[0].currentbillamount,
              ).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Arrears')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].arrears).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={Styles.billRowData}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Credits and Adjustment')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].credits).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={[Styles.billRowData]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.GOK Subsidy')}</Text>
          </View>
          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].goksubcidy).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={[Styles.billRowData]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Net Payable')}</Text>
          </View>

          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.UsrBillDetails[0].netpayable).toFixed(2)}
            </Text>
          </View>
        </View>
        <View style={[Styles.billRowData, {borderBottomWidth: 0}]}>
          <View style={Styles.billLabelContainer}>
            <Text>{Geti18Name('Bill.Outstanding Amount')}</Text>
          </View>

          <View style={{flex: 1}}>
            <Text type="T">:</Text>
          </View>
          <View
            style={{
              flex: 5,
              alignItems: 'flex-end',
            }}>
            <Text type="T">
              {Number(this.billData?.MyData[0].currentbalance).toFixed(2)}
            </Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private getBillDetails(): Promise<any> {
    const {accountId, billNumber, phoneNumber} = this.props.route.params;
    return this.billService.getBillDetails({
      billNumber,
      accountId,
      phoneNumber,
    });
  }

  private onPayBill() {
    const phoneNumber = this.context.user.CustomerData.phoneno;
    const accountPhoneNumber = this.billData?.MyData[0]?.phonenumber;
    const accountId = this.billData?.MyData[0]?.accountid;
    const name = this.billData?.MyData[0]?.name;
    const premiseAddress = this.billData?.MyData[0]?.premiseinfo;
    const emailId = this.billData?.MyData[0]?.emailid;
    const dueDate = this.billData?.UsrBillDetails[0]?.paymentduedate;
    const RRNumber = this.billData?.MyData[0]?.rrnumber;
    const tariffPlan = this.billData?.MyData[0]?.tariffplan;
    // const billAmount = this.billData?.UsrBillDetails[0]?.currentbillamount
    // const outstandingAmount = this.state.data.outstandingAmount;
    const outstandingAmount = this.billData?.MyData[0].currentbalance;
    const billNumber = this.billData?.UsrBillDetails[0]?.billno;
    const userBillNumber = this.billData?.UsrBillDetails[0]?.userbillid;

    this.navigateTo('PayBillScreen', {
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
      meterType: this.meterType,
    });
  }

  private downloadTransaction() {
    const {accountId, billNumber, phoneNumber} = this.props.route.params;
    const url =
      AppConstant.apiEndpoint +
      'BillDownload/Download?accountid=' +
      `${accountId}&billno=${billNumber}&phonenumber=${phoneNumber}`;
    this.navigateTo('Shared', {
      screen: 'PDFViewScreen',
      params: {
        url,
        name: Geti18Name('View Bill'),
      },
    });
  }
}
