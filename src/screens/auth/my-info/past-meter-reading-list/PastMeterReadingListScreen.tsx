import React from 'react';
import {Alert, FlatList, SafeAreaView} from 'react-native';
import {MeterReadingService} from '../../../../business/api/MeterReadingService';

import UserContext from '../../../../context/UserContext';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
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

import {Styles} from './PastMeterReadingListScreenStyle';

interface meterReading {
  accountid: string;
  createddate: string;
  id: string;
  kwh: string;
  md: string;
  pf: string;
}

interface screenDataModel extends ScreenDataModel {
  meterReadings?: [];
}
export class PastMeterReadingListScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private meterReadingService: MeterReadingService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {meterReadings: []});
    this.meterReadingService = new MeterReadingService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getPastMeterReadingList();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <View style={Styles.container}>{this.renderPastMeterReading()}</View>
      </SafeAreaView>
    );
  }

  private renderPastMeterReading(): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <FlatList
          data={this.state.data.meterReadings}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{marginTop: 5}}>{this.renderMeterReading(item)}</View>
          )}
          ListEmptyComponent={this.renderEmptyPastMeterReading() as any}
        />
      </View>
    );
  }

  private renderMeterReading(item: meterReading): React.ReactNode {
    return (
      <ShadowView style={Styles.readingListContainer}>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              KWH
            </Text>
          </View>
          <View style={Styles.readingData}>
            <Text>{item.kwh}</Text>
          </View>
        </View>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              MD
            </Text>
          </View>
          <View style={Styles.readingData}>
            <Text>{item.md}</Text>
          </View>
        </View>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              PF
            </Text>
          </View>
          <View style={Styles.readingData}>
            <Text>{item.pf}</Text>
          </View>
        </View>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Date')}
            </Text>
          </View>
          <View style={Styles.readingData}>
            <Text>{item.createddate}</Text>
          </View>
        </View>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}></View>
          <View style={{flex: 2, paddingLeft: 10}}>
            <TouchableOpacityButton
              textStyle={{color: ColorTheme.BLUE, fontSize: 14}}
              style={{
                backgroundColor: 'transparent',
                height: 30,
                width: 80,
                borderWidth: 1,
                borderColor: ColorTheme.BLUE,
              }}
              text={Geti18Name('View')}
              onPress={() =>
                this.onPostMeterReading(item)
              }></TouchableOpacityButton>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyPastMeterReading(): React.ReactNode {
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
            {Geti18Name('No transactions available')}
          </Text>
        </View>
      </ShadowView>
    );
  }

  private getPastMeterReadingList() {
    const {defaultAccountNumber} = this.context.user;
    if (!defaultAccountNumber) {
      Alert.alert('No account exist. \n Please add account');
    }
    return this.meterReadingService
      .getPastMeterReadingList(defaultAccountNumber)
      .then((response: any) => {
        // console.log('getPastMeterReadingList', response);
        if (response.data) {
          this.updateStateData({
            meterReadings: response.data,
          });
        }
      });
  }

  private onPostMeterReading(item: meterReading) {
    this.navigateTo('PastMeterReadingScreen', {id: item.id});
  }
}
