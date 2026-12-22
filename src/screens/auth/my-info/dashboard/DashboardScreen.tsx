import React from 'react';

import {Styles} from './DashboardScreenStyle';
import UserContext from '../../../../context/UserContext';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {ApiService} from '../../../../core/api/ApiService';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Text, View, WebView} from '../../../../core/theme/Themed';
import {FlatList, ScrollView} from 'react-native';
import {ColorTheme} from '../../../../core/theme/Colors';
import {BaseScreenComponentNoFeedback} from '../../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import Layout from '../../../../core/constants/Layout';

interface screenDataModel extends ScreenDataModel {
  url?: string;
}

export class DashboardScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private apiService: ApiService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {});
    this.apiService = new ApiService();
  }

  protected renderScreen(): React.ReactNode {
    return <View style={Styles.container}>{this.renderWeb()}</View>;
  }

  // protected setupDataOnMount(): void {
  //   super.setupDataOnMount();
  //   this.setState({inProgress: true});
  // }

  private renderWeb(): React.ReactNode {
    const {defaultAccountNumber} = this.context.user;
    const billingURL =
      this.apiService.apiEndpoint +
      'Dashboard/BillingDashboard?accountid=' +
      defaultAccountNumber;

    const usageURL =
      this.apiService.apiEndpoint +
      'Dashboard/UsageDashboard?accountid=' +
      defaultAccountNumber;
    const paymentURL =
      this.apiService.apiEndpoint +
      'Dashboard/PaymentsDashboard?accountid=' +
      defaultAccountNumber;
    return (
      <React.Fragment>
        <View>
          {/* <ScrollView
            // contentContainerStyle={{flex: 1}}
            // style={{paddingVertical: 20}}
            horizontal
            // scrollEnabled={true}
            // showsHorizontalScrollIndicator={true}
            // pagingEnabled={true}
            // snapToInterval={totalItemWidth}
          >
            <View style={Styles.graphContainer}>
              <Text type="L" style={Styles.itemHeader}>
                Bill Graph
              </Text>
              <WebView source={{uri: billingURL}} overScrollMode="never" />
            </View>
            <View style={Styles.graphContainer}>
              <Text type="L" style={Styles.itemHeader}>
                Consumption Graph
              </Text>
              <WebView source={{uri: usageURL}} />
            </View>
            <View style={Styles.graphContainer}>
              <Text type="L" style={Styles.itemHeader}>
                Payment Graph
              </Text>
              <WebView source={{uri: paymentURL}} />
            </View>
          </ScrollView> */}
          <FlatList
            // style={{height: '100%'}}
            style={{width: Layout.window.width + 5, height: '100%'}}
            horizontal
            pagingEnabled={true}
            showsHorizontalScrollIndicator={false}
            legacyImplementation={false}
            data={[
              {name: 'Billing and Payment Graph', url: billingURL},
              {name: 'Consumption Graph', url: usageURL},
              {name: 'Payment Graph', url: paymentURL},
            ]}
            renderItem={item => {
              return (
                <View
                  style={{
                    width: Layout.window.width,
                    // height: '50%',
                    // flexDirection: 'row',
                    borderRadius: 6,
                    padding: 5,
                    backgroundColor: ColorTheme.WHITE,
                  }}>
                  <Text type="L" style={Styles.itemHeader}>
                    {item.item.name}
                  </Text>
                  <WebView source={{uri: item.item.url}} />
                </View>
              );
            }}
            // keyExtractor={photo => photo.id}

            // ItemSeparatorComponent={this.itemSeparatorComponent}
            // ItemSeparatorComponent={() => {
            //   return (
            //     <View
            //       style={{
            //         // height: '100%',
            //         width: 5,
            //         backgroundColor: 'green',
            //       }}
            //     />
            //   );
            // }}
          />
        </View>
      </React.Fragment>
    );
  }
}
