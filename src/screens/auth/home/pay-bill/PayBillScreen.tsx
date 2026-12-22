import React from 'react';
import {Alert} from 'react-native';
import {PayBillComponentScreen} from '../../../../business/components/pay-bill/PayBillComponentScreen';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {View} from '../../../../core/theme/Themed';

import {Styles} from './PayBillScreenStyle';

interface screenDataModel extends ScreenDataModel {}
export class PayBillScreen extends BaseScreenComponentOnMount<screenDataModel> {
  constructor(props: any) {
    super(props);
  }

  protected renderScreen(): React.ReactNode {
    // Alert.alert('PayBillScreen');
    return (
      <View style={Styles.container}>
        <PayBillComponentScreen {...this.props}></PayBillComponentScreen>
      </View>
    );
  }
}
