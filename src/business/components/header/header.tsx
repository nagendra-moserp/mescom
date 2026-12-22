import React from 'react';
import {Image, Platform} from 'react-native';
import {AppImages} from '../../../assets/images/AppImages';
import {ColorTheme, ColorTheme2} from '../../../core/theme/Colors';
import {Text, TextInput, View} from '../../../core/theme/Themed';
import {EmployeeAuthHeaderComponentScreen} from '../employee-auth-header/EmployeeAuthHeaderComponentScreen';

export const HeaderComponent = ({
  rightHeader,
  leftHeader,
  navigation,
}: {
  rightHeader?: string;
  leftHeader: string;
  navigation: any;
}) => {
  const marginTop = Platform.OS == 'ios' ? '-14%' : 0;
  const paddingTop = Platform.OS == 'ios' ? '10%' : '5%';

  return (
    <React.Fragment>
      <View
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          //   paddingHorizontal: 20,
          backgroundColor: ColorTheme2(true).BLUE,
          flexDirection: 'row',
          marginTop,
          paddingTop,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Image
            source={AppImages.home_WHITE}
            style={{height: 60, width: 60}}
          />
          <Text style={{fontSize: 20, color: ColorTheme.WHITE}}>
            {leftHeader}
          </Text>
        </View>
        <View>
          <EmployeeAuthHeaderComponentScreen
            navigation={navigation}
            route={{}}></EmployeeAuthHeaderComponentScreen>
        </View>
      </View>
    </React.Fragment>
  );
};
