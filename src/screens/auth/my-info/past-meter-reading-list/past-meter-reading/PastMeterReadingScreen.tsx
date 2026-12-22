import React from 'react';
import {Image, SafeAreaView, ScrollView} from 'react-native';

import {Styles} from './PastMeterReadingScreenStyle';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../core/components/base-screen/BaseScreenComponent';
import {MeterReadingService} from '../../../../../business/api/MeterReadingService';
import {Text, View} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {Geti18Name} from '../../../../../i18n/i18n';

interface meterReading {
  accountid: string;
  createddate: string;
  id: number;
  kwh: number;
  kwhphoto: string;
  md: string;
  mdphoto: string;
  pf: string;
  pfphoto: string;
}
interface screenDataModel extends ScreenDataModel {
  id?: string;
  meterReading?: meterReading;
}
export class PastMeterReadingScreen extends BaseScreenComponent<screenDataModel> {
  private meterReadingService: MeterReadingService;

  constructor(props: any) {
    super(props, {
      id: props.route.params.id,
    });
    this.meterReadingService = new MeterReadingService();
  }

  protected loadData(): Promise<any> {
    return this.getPastMeterReading();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <ScrollView style={Styles.container}>
          {this.renderMeterReading()}
        </ScrollView>
      </SafeAreaView>
    );
  }

  private renderMeterReading(): React.ReactNode {
    const {meterReading} = this.state.data;

    return (
      <View style={Styles.readingListContainer}>
        <View style={Styles.readingContainer}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Date')}
            </Text>
          </View>
          <View style={Styles.readingData}>
            <Text>{meterReading?.createddate}</Text>
          </View>
        </View>

        {meterReading?.kwh && (
          <View style={{height: 220, marginBottom: 10}}>
            <View style={Styles.readingContainer}>
              <View style={{flex: 1}}>
                <Text type="T" style={{color: ColorTheme.BLUE}}>
                  KWH
                </Text>
              </View>
              <View style={Styles.readingData}>
                <Text>{meterReading?.kwh}</Text>
              </View>
            </View>
            <View style={Styles.readingImageContainer}>
              <Text type="T" style={{color: ColorTheme.BLUE}}>
                KWH {Geti18Name('Image')}
              </Text>
              <View
                style={{
                  width: '100%',
                  height: 160,
                  marginTop: 10,
                }}>
                {meterReading?.kwhphoto && (
                  <Image
                    style={{
                      height: '100%',
                      width: '100%',
                      borderColor: ColorTheme.GRAY_LIGHT,
                      borderWidth: 1,
                    }}
                    source={{
                      uri: 'data:image/png;base64,' + meterReading.kwhphoto,
                    }}
                  />
                )}
              </View>
            </View>
          </View>
        )}
        {meterReading?.md && (
          <View style={{height: 220, marginBottom: 10}}>
            <View style={Styles.readingContainer}>
              <View style={{flex: 1}}>
                <Text type="T" style={{color: ColorTheme.BLUE}}>
                  MD
                </Text>
              </View>
              <View style={Styles.readingData}>
                <Text>{meterReading?.md}</Text>
              </View>
            </View>

            <View style={Styles.readingImageContainer}>
              <Text type="T" style={{color: ColorTheme.BLUE}}>
                MD {Geti18Name('Image')}
              </Text>
              <View
                style={{
                  width: '100%',
                  height: 160,
                  marginTop: 10,
                }}>
                <Image
                  style={{
                    height: '100%',
                    width: '100%',
                    borderColor: ColorTheme.GRAY_LIGHT,
                    borderWidth: 1,
                  }}
                  source={{
                    uri: 'data:image/png;base64,' + meterReading.mdphoto,
                  }}
                />
              </View>
            </View>
          </View>
        )}

        {meterReading?.pf && (
          <View style={{height: 220}}>
            <View style={Styles.readingContainer}>
              <View style={{flex: 1}}>
                <Text type="T" style={{color: ColorTheme.BLUE}}>
                  PF
                </Text>
              </View>
              <View style={Styles.readingData}>
                <Text>{meterReading?.md}</Text>
              </View>
            </View>
            <View style={Styles.readingImageContainer}>
              <Text type="T" style={{color: ColorTheme.BLUE}}>
                PF {Geti18Name('Image')}
              </Text>
              <View
                style={{
                  width: '100%',
                  height: 160,
                  marginTop: 10,
                }}>
                <Image
                  style={{
                    height: '100%',
                    width: '100%',
                    borderColor: ColorTheme.GRAY_LIGHT,
                    borderWidth: 1,
                  }}
                  source={{
                    uri: 'data:image/png;base64,' + meterReading.pfphoto,
                  }}
                />
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }

  private getPastMeterReading() {
    // console.log('getPastMeterReadingInformation req');
    return this.meterReadingService
      .getPastMeterReadingInformation(this.state.data.id as string)
      .then((response: any) => {
        // console.log(
        //     'getPastMeterReadingInformation response.data[0]',
        //     response.data[0]
        // );
        if (response.data && response.data[0]) {
          this.updateStateData({
            meterReading: response.data[0],
          });
        }
      });
  }
}
