import React from 'react';

import {Styles} from './ViewBillScreenStyle';
import {GetStackOptions} from '../../../../navigation/NavigationUtilityFunctions';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {Text, TouchableOpacity, View} from '../../../../core/theme/Themed';
import {AppConstant} from '../../../../core/constants/AppConstants';
import {ColorTheme} from '../../../../core/theme/Colors';
import {ViewBillComponentScreen} from '../../../../business/components/view-bill/ViewBillComponentScreen';

import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Geti18Name} from '../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {}

export class ViewBillScreen extends BaseScreenComponentOnMount<screenDataModel> {
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetStackOptions(navigation, route, true, Geti18Name('View Bill')),
    headerRight: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={() => {
            const {accountId, billNumber, phoneNumber} = route.params;

            const url =
              AppConstant.apiEndpoint +
              'BillDownload/Download?accountid=' +
              `${accountId}&billno=${billNumber}&phonenumber=${phoneNumber}`;
            navigation.navigate('Shared', {
              screen: 'PDFViewScreen',
              params: {
                url,
                name: Geti18Name('View Bill'),
              },
            });
          }}>
          <Text style={{color: ColorTheme.WHITE, paddingRight: 15}} type="L">
            {Geti18Name('Save')}
          </Text>
        </TouchableOpacity>
      </View>
    ),
  });
  constructor(props: any) {
    super(props);
  }

  protected renderScreen(): React.ReactNode {
    // alert('test');
    return (
      <View style={Styles.container}>
        <ViewBillComponentScreen {...this.props}></ViewBillComponentScreen>
      </View>
    );
  }
}
