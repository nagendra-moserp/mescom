import React from 'react';
import {ScrollView} from 'react-native-gesture-handler';

import UserContext from '../../../context/UserContext';

import {Styles} from './EnergyChargesScreenStyle';

import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {DataService} from '../../../business/api/DataService';
import {LabelTextInputRef} from '../../../core/theme/LabelTextInput';
import {
  Picker,
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseStyle} from '../../../core/theme/BaseStyle';

interface iTariffPlan {
  tariff_cat_name: string;
  tariff_cat_desc: string;
  tariff_cat_id: number;
}

interface iTariffDetails {
  approvdetails: string;
  approvedyear: string;
  particulars: string;
}

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  tariffPlans?: number;
  tariffPlan?: iTariffPlan;
  tariffDetails?: Array<iTariffDetails>;
  units?: number;
  energyChargesData?: any;
  energyCharges?: any;
}
export class EnergyChargesScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  private tariffPlans: Array<iTariffPlan>;
  constructor(props: any) {
    super(props, {accountId: '', tariffPlan: {} as any});
    this.tariffPlans = [];
    this.dataService = new DataService();
  }
  static contextType = UserContext;

  protected loadDataOnMount(): Promise<any> {
    return this.getCategory().then(() => Promise.resolve());
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView style={Styles.container}>
        <View style={Styles.controlContainer}>
          <Picker
            labelText={Geti18Name('Tariff Category')}
            addEmptyOption={false}
            enabled={!this.state.inProgress}
            selectedValue={this.state.data.tariffPlan?.tariff_cat_id}
            options={this.tariffPlans}
            labelKey={'tariff_cat_name'}
            valueKey={'tariff_cat_id'}
            onValueChange={(tariffId: any) => {
              this.onCategoryChange(tariffId);
            }}></Picker>
        </View>
        <View style={Styles.controlContainer}>
          <LabelTextInputRef
            maxLength={300}
            label={Geti18Name('Units')}
            multiline={true}
            keyboardType={'numeric'}
            value={this.state.data.units as any}
            onChangeText={(watts: any) =>
              this.updateStateData({
                units: watts,
                energyChargesData: null,
                energyCharges: null,
              })
            }></LabelTextInputRef>
        </View>
        <View style={Styles.buttonContainer}>
          <TouchableOpacityButton
            text={Geti18Name('Calculate')}
            disabled={this.state.inProgress || !this.state.data.units}
            inProgress={this.state.inProgress}
            onPress={() =>
              this.onCalculateEnergyCharges()
            }></TouchableOpacityButton>
        </View>
        {this.renderTariff()}
      </ScrollView>
    );
  }

  private renderTariff(): React.ReactNode {
    if (
      this.state.data.energyChargesData &&
      this.state.data.energyChargesData?.length > 0
    ) {
      return (
        <React.Fragment>
          <View
            style={{
              width: '95%',
              marginVertical: 20,
              alignSelf: 'center',
            }}>
            <View
              style={{
                flex: 1,
                paddingHorizontal: 10,
                alignItems: 'center',
                flexDirection: 'row',
                minHeight: 40,
                backgroundColor: ColorTheme.BLUE,
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6,
              }}>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text type={'H'} style={{color: ColorTheme.WHITE}}>
                  Units
                </Text>
              </View>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text type={'H'} style={{color: ColorTheme.WHITE}}>
                  Total
                </Text>
              </View>
            </View>
            <ShadowView
              borderRadius={0}
              style={[
                {
                  flexGrow: 1,
                  flexDirection: 'column',
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  ...BaseStyle.DataView,
                  marginVertical: 0,
                },
              ]}>
              {(
                this.state.data.energyChargesData as Array<{
                  key: string;
                  value: string;
                }>
              ).map((item, index) => {
                return (
                  <View
                    key={index}
                    style={{
                      minHeight: 40,
                      flexDirection: 'row',
                      ...BaseStyle.BaseCenterAlignment,
                      marginLeft: 10,
                      borderBottomWidth:
                        !!this.state.data.energyChargesData &&
                        index == this.state.data.energyChargesData?.length - 1
                          ? 0
                          : 0.5,
                      borderBottomColor: ColorTheme.GRAY_LIGHT,
                    }}>
                    <View
                      style={{
                        flex: 1,
                        justifyContent: 'center',
                      }}>
                      <Text type="T">{item.key}</Text>
                    </View>
                    <View
                      style={{
                        flex: 1,
                        ...BaseStyle.BaseCenterAlignment,
                      }}>
                      <Text>{item.value}</Text>
                    </View>
                  </View>
                );
              })}
            </ShadowView>

            <View
              style={{
                flex: 1,
                paddingHorizontal: 10,
                alignItems: 'center',
                flexDirection: 'row',
                minHeight: 40,
              }}>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text
                  type={'H'}
                  // style={{ color: ColorTheme.WHITE }}
                >
                  Total
                </Text>
              </View>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text
                  type={'H'}
                  // style={{ color: ColorTheme.WHITE }}
                >
                  {this.state.data.energyCharges}
                </Text>
              </View>
            </View>
          </View>
        </React.Fragment>
      );
    }
  }

  private onCategoryChange(tariff_cat_id: React.ReactText) {
    const item = this.tariffPlans.find(
      item => item.tariff_cat_id == tariff_cat_id,
    );
    this.updateStateData({
      tariffPlan: item,
      energyChargesData: null,
      energyCharges: null,
    });
  }

  private getCategory() {
    return this.dataService.getTariffPlans().then((response: any) => {
      // console.log('getTariffPlans', response);
      if (response && response.TariffCatg) {
        this.tariffPlans = response.TariffCatg as any;
        this.updateStateData({tariffPlan: response.TariffCatg[0]});
      }
    });
  }

  private onCalculateEnergyCharges(): void {
    this.setState({inProgress: true});
    const {tariffPlan, units: watts} = this.state.data;
    this.dataService
      .getEnergyChargesForTariff(tariffPlan?.tariff_cat_id as any, watts as any)
      .then((response: any) => {
        // console.log('getEnergyChargesForTariff', response);
        if (response && response.text) {
          let energyChargesData = [];
          for (let item in response.text) {
            energyChargesData.push({
              key: item,
              value: response.text[item],
            });
          }
          this.updateStateData({
            energyChargesData,
            energyCharges: response.energycharges,
          });
          this.setState({inProgress: false});
        }
      });
  }
}
