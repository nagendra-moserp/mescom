import React from 'react';
import {Alert, FlatList, SafeAreaView} from 'react-native';
import {BillService} from '../../../../business/api/BillService';

import UserContext from '../../../../context/UserContext';
import {BaseScreenComponentNoFeedback} from '../../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../core/theme/StyledText';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {Geti18Name} from '../../../../i18n/i18n';

import {Styles} from './PastBillScreenStyle';

interface screenDataModel extends ScreenDataModel {
  selectedDate?: Date;
  transactions?: [];
}
export class PastBillScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private billService: BillService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  constructor(props: any) {
    super(props, {transactions: []});
    this.billService = new BillService();
  }

  protected loadData(): Promise<any> {
    return this.getPastBills();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <View style={Styles.container}>{this.renderBills()}</View>
      </SafeAreaView>
    );
  }

  private renderBills(): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <FlatList
          data={this.state.data.transactions}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{marginTop: 5}}>{this.renderBill(item)}</View>
          )}
          ListEmptyComponent={this.renderEmptyPastBills() as any}
        />
      </View>
    );
  }

  private renderBill(item: any): React.ReactNode {
    return (
      <ShadowView style={Styles.BillListContainer}>
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Bill.Bill Number')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text>{item.billnodisplay}</Text>
          </View>
        </View>
        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Bill.Billing Period')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.billingperiod}
            </Text>
          </View>
        </View>

        <View style={Styles.BillContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Amount')}
            </Text>
          </View>
          <View style={Styles.BillData}>
            <Text>Rs. {item.currentbillamount}</Text>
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
              text={Geti18Name('View Bill')}
              onPress={() => this.onViewBill(item)}></TouchableOpacityButton>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyPastBills(): React.ReactNode {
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
          <Text style={{marginLeft: 5}}>
            {Geti18Name('No bills available')}
          </Text>
        </View>
      </ShadowView>
    );
  }

  private getPastBills() {
    const {defaultAccountNumber} = this.context.user;
    if (!defaultAccountNumber) {
      Alert.alert(
        Geti18Name('Note'),
        'No account exist. \n Please add account',
      );
      this.props.navigation.goBack();
      return Promise.resolve(null);
    }
    return this.billService
      .getPastBills(defaultAccountNumber)
      .then((response: any) => {
        // console.log('getPastBills', response);
        if (response.billingdata) {
          this.updateStateData({
            transactions: response.billingdata,
          });
        }
      });
  }

  private onViewBill(item: any) {
    const {defaultAccountNumber} = this.context.user;
    const phoneNumber = this.context.user.CustomerData.phoneno;

    this.navigateTo('AuthStack', {
      screen: 'HomeNavigator',
      params: {
        screen: 'ViewBillScreen',
        params: {
          billNumber: item.billno,
          accountId: defaultAccountNumber,
          phoneNumber,
          isPastBill: true,
        },
      },
    });
  }
}
