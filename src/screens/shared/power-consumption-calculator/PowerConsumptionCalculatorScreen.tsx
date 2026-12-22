import React from 'react';

import {Alert, Animated, KeyboardAvoidingView, ScrollView} from 'react-native';
import {DataService} from '../../../business/api/DataService';
import UserContext from '../../../context/UserContext';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../core/theme/Colors';
import {
  Picker,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {Geti18Name} from '../../../i18n/i18n';
import {Styles} from './PowerConsumptionCalculatorScreenStyle';

const APPLIANCE_TYPE = [
  {
    name: 'Appliances',
    isVisible: true,
    animation: new Animated.Value(0),
    height: 200,
    appliances: [
      {
        name: 'Incan-descent Lamps(Bulb)',
        watts: 44,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Lamps(CFL)',
        watts: 22,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Tube Lights',
        watts: 40,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      //     ],
      // },
      // {
      //     name: 'Heating Appliance',
      //     isVisible: true,
      //     animation: new Animated.Value(0),
      //     height: 400,
      //     appliances: [
      {
        name: 'Electric Iron',
        watts: 800,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Immersion Heater',
        watts: 1500,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Water Heater',
        watts: 1000,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Toaster',
        watts: 800,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Electric Stove',
        watts: 1000,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Oven',
        watts: 400,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
      {
        name: 'Water Geyser',
        watts: 2000,
        numberOfEquipments: '',
        averageHoursPerDay: '',
        approxUnitsPerMonth: '',
      },
    ],
  },
];

interface iApplianceType {
  name: string;
  isVisible: boolean;
  appliances: Array<iAppliance>;
  animation: any;
  height: any;
}
interface iAppliance {
  name: string;
  watts: number;
  numberOfEquipments: number;
  averageHoursPerDay: number;
  approxUnitsPerMonth: number;
}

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
  applianceTypes?: Array<iApplianceType>;
  tariffDetails?: Array<iTariffDetails>;
  tariffPlan?: iTariffPlan;
  energyCharges?: number;
}
export class PowerConsumptionCalculatorScreen extends BaseScreenComponentOnMount<screenDataModel> {
  static contextType = UserContext;
  private tariffPlans: Array<iTariffPlan>;
  private dataService: DataService;
  constructor(props: any) {
    super(props, {applianceTypes: APPLIANCE_TYPE as any});
    this.tariffPlans = [];
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getCategory().then(() => Promise.resolve());
  }

  protected setupDataOnMount(): void {
    this.resetCalculateOptions();
    super.setupDataOnMount();
  }

  protected renderScreen(): React.ReactNode {
    return <View style={Styles.container}>{this.calculateOptions()}</View>;
  }

  private calculateOptions(): React.ReactNode {
    const {applianceTypes} = this.state.data;
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <ScrollView
          style={{
            flex: 1,
            width: '100%',
            marginTop: 10,
            paddingHorizontal: 5,
          }}>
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
          {applianceTypes?.map((item: iApplianceType, index) => (
            <View
              key={index}
              style={{
                width: '100%',
                marginTop: 2,
              }}>
              {this.renderApplianceType(item, index)}
            </View>
          ))}
          <KeyboardAvoidingView
            behavior="height"
            style={{
              // position: 'absolute',
              // bottom: 0,
              width: '100%',
              alignItems: 'center',
            }}>
            <TouchableOpacityButton
              text={Geti18Name('Calculate')}
              onPress={() => {
                this.onCalculate();
              }}></TouchableOpacityButton>
            <TouchableOpacityButton
              text={Geti18Name('Clear')}
              onPress={() => {
                this.onResetValues();
              }}></TouchableOpacityButton>
          </KeyboardAvoidingView>
        </ScrollView>
      </View>
    );
  }

  private renderApplianceType(
    applianceType: iApplianceType,
    applianceTypeIndex: number,
  ): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <TouchableOpacity
          style={{
            backgroundColor: ColorTheme.BLUE,
            height: 35,
            justifyContent: 'center',
            paddingHorizontal: 10,
            borderRadius: 4,
          }}
          // onPress={() => {
          //     let applianceTypes = this.state.data.applianceTypes;
          //     applianceTypes.forEach((item) => {
          //         item.appliances.forEach(
          //             (appliance) =>
          //                 (appliance.approxUnitsPerMonth = 0)
          //         );
          //         if (item.name == applianceType.name) {
          //             // alert(applianceType.name + item.isVisible)
          //             item.isVisible = !item.isVisible;
          //         } else {
          //             item.isVisible = false;
          //         }

          //         Animated.spring(
          //             //Step 4
          //             item.animation,
          //             {
          //                 toValue: item.height,
          //                 useNativeDriver: false,
          //             }
          //         ).start(); //Step 5
          //     });
          //     // this.updateStateData({ applianceTypes });
          // }}
        >
          <Text type={'L'} style={{color: ColorTheme.WHITE}}>
            {Geti18Name(applianceType.name)}
          </Text>
        </TouchableOpacity>
        {applianceType.isVisible && (
          <Animated.View
            style={{
              marginVertical: 5,
              // height: applianceType.animation,
              minHeight: 200,
              alignSelf: 'center',
            }}
            onLayout={event => this.setMinHeight(event, applianceTypeIndex)}>
            <View style={{flexDirection: 'row'}}>
              <Text style={Styles.header}>Appliances</Text>
              <Text style={Styles.subHeader}>Watts</Text>
              <Text style={Styles.subHeader}>No of Eqpmt</Text>
              <Text style={Styles.subHeader}>Avg hrs/Day</Text>
              <Text style={Styles.subHeader}>Approx Units/Month</Text>
            </View>
            {applianceType.appliances.map((appliance, index) =>
              this.renderAppliance(appliance, applianceTypeIndex, index),
            )}
            <View style={{flexDirection: 'row'}}>
              <Text style={Styles.header}></Text>
              <Text style={Styles.subHeader}></Text>
              <Text style={Styles.subHeader}></Text>
              <Text style={[Styles.subHeader, {paddingVertical: 5}]}>
                {Geti18Name('Total')}
              </Text>
              <Text
                style={[
                  // Styles.subHeader,
                  {
                    paddingVertical: 5,
                    textAlign: 'center',
                    minWidth: 65,
                  },
                ]}>
                {applianceType.appliances
                  .reduce(
                    (acc, item) => acc + Number(item.approxUnitsPerMonth),
                    0,
                  )
                  .toFixed(2)}
              </Text>
            </View>
            {!!this.state.data.energyCharges && (
              <View style={{flexDirection: 'row'}}>
                <Text style={Styles.header}></Text>
                <Text style={Styles.subHeader}></Text>
                <Text style={Styles.subHeader}></Text>
                <Text style={[Styles.subHeader, {paddingVertical: 5}]}>
                  {Geti18Name('Bill.Energy Charges')}
                </Text>
                <Text
                  style={[
                    // Styles.subHeader,
                    {
                      paddingVertical: 5,
                      textAlign: 'center',
                      minWidth: 65,
                    },
                  ]}>
                  {this.state.data.energyCharges}
                </Text>
              </View>
            )}
          </Animated.View>
        )}
      </View>
    );
  }

  private renderAppliance(
    appliance: iAppliance,
    applianceTypeIndex: number,
    applianceIndex: number,
  ): React.ReactNode {
    // let applianceTypes = this.state.data.applianceTypes;
    // appliance.approxUnitsPerMonth = 0
    // applianceTypes[applianceTypeIndex].appliances[applianceIndex] = appliance
    // this.updateStateData({ applianceTypes })
    return (
      <View key={applianceIndex} style={{width: '100%', flexDirection: 'row'}}>
        <View
          style={[
            Styles.dataHeader,
            {
              borderTopWidth: applianceIndex == 0 ? 1 : 0,
              borderLeftWidth: 1,
            },
          ]}>
          <Text
            style={{
              fontSize: 11,
              textAlignVertical: 'center',
            }}>
            {appliance.name}
          </Text>
        </View>
        <View
          style={[
            Styles.dataSubHeader,
            {
              borderTopWidth: applianceIndex == 0 ? 1 : 0,
              minWidth: 65,
              maxWidth: 65,
            },
          ]}>
          <TextInput
            style={Styles.input}
            viewContainerStyle={{marginVertical: 5}}
            maxLength={5}
            keyboardType={'numeric'}
            placeholder="Watts"
            value={appliance.watts.toString()}
            regex={/^[\d]+$/}
            onChangeText={(watts: any) => {
              // console.log('onkeyPress', 'onChangeText');

              let applianceTypes = this.state.data.applianceTypes;
              const value = Number(watts);
              if (!isNaN(value)) {
                let appliance = (applianceTypes as any)[applianceTypeIndex]
                  .appliances[applianceIndex];
                appliance.watts = value;
                appliance.approxUnitsPerMonth = this.getMonthlyUsage(appliance);
                (applianceTypes as any)[applianceTypeIndex].appliances[
                  applianceIndex
                ] = appliance;
                this.updateStateData({applianceTypes});
              }
            }}
          />
        </View>
        <View
          style={[
            Styles.dataSubHeader,
            {
              borderTopWidth: applianceIndex == 0 ? 1 : 0,
            },
          ]}>
          <TextInput
            viewContainerStyle={{
              marginVertical: 5,
              alignContent: 'center',
            }}
            style={Styles.input}
            maxLength={4}
            keyboardType={'numeric'}
            placeholder="0"
            value={(this.state.data.applianceTypes as any)[
              applianceTypeIndex
            ].appliances[applianceIndex].numberOfEquipments.toString()}
            // autoFocus={true}
            onChangeText={equipments => {
              let applianceTypes = this.state.data.applianceTypes;
              const value = Number(equipments);
              if (!isNaN(value)) {
                let appliance = (applianceTypes as any)[applianceTypeIndex]
                  .appliances[applianceIndex];
                appliance.numberOfEquipments = value;
                appliance.approxUnitsPerMonth = this.getMonthlyUsage(appliance);
                (applianceTypes as any)[applianceTypeIndex].appliances[
                  applianceIndex
                ] = appliance;
                this.updateStateData({applianceTypes});
              }
            }}
          />
        </View>
        <View
          style={[
            Styles.dataHeader,
            {
              borderTopWidth: applianceIndex == 0 ? 1 : 0,
            },
          ]}>
          <TextInput
            viewContainerStyle={{
              marginVertical: 5,
              alignContent: 'center',
            }}
            style={Styles.input}
            maxLength={2}
            keyboardType={'numeric'}
            placeholder="1-24 hrs"
            value={(this.state.data.applianceTypes as any)[
              applianceTypeIndex
            ].appliances[applianceIndex].averageHoursPerDay.toString()}
            onChangeText={hours => {
              const value = Number(hours);
              if (!isNaN(value)) {
                let applianceTypes = this.state.data.applianceTypes;
                let appliance = (applianceTypes as any)[applianceTypeIndex]
                  .appliances[applianceIndex];
                appliance.averageHoursPerDay = value;
                appliance.approxUnitsPerMonth = this.getMonthlyUsage(appliance);
                (applianceTypes as any)[applianceTypeIndex].appliances[
                  applianceIndex
                ] = appliance;
                this.updateStateData({applianceTypes});
              }
            }}
          />
        </View>
        <View
          style={[
            Styles.dataSubHeader,
            {
              borderTopWidth: applianceIndex == 0 ? 1 : 0,
              minWidth: 70,
            },
          ]}>
          <TextInput
            viewContainerStyle={{
              marginVertical: 5,
              alignContent: 'center',
            }}
            style={Styles.input}
            maxLength={4}
            keyboardType={'numeric'}
            placeholder="0"
            value={appliance.approxUnitsPerMonth.toString()}
            editable={false}
          />
        </View>
      </View>
    );
  }

  private setMinHeight(event: any, applianceTypeIndex: any) {
    let applianceTypes = this.state.data.applianceTypes;
    (applianceTypes as any)[applianceTypeIndex].height =
      event.nativeEvent.layout.height;
    // console.log(event.nativeEvent.layout.height, applianceTypes[applianceTypeIndex])
    this.updateStateData({applianceTypes});
  }

  private onCalculate() {
    const {applianceTypes} = this.state.data;
    let consumption = 0;
    applianceTypes?.forEach(applianceType => {
      applianceType.appliances.forEach(appliance => {
        // console.log(appliance)
        let {approxUnitsPerMonth} = appliance;
        if (approxUnitsPerMonth) {
          // console.log(`${approxUnitsPerMonth}`)
          consumption += approxUnitsPerMonth;
        }
      });
    });

    if (consumption) {
    }

    if (consumption) {
      this.calculateEnergyCharges(consumption).then(() => {
        Alert.alert(
          Geti18Name('Note'),
          `Approximate Units consumption per month : ${consumption} Units` +
            (!!this.state.data.energyCharges
              ? `\nEnergy Charges : ${this.state.data.energyCharges}`
              : ''),
        );
      });
    } else {
      Alert.alert(
        Geti18Name('Note'),
        'Please enter Watts, Number Of Equipments and Average Hours',
      );
    }
  }

  private getMonthlyUsage(appliance: any) {
    let {watts, numberOfEquipments, averageHoursPerDay} = appliance;
    return (watts * numberOfEquipments * averageHoursPerDay * 30) / 1000;
  }

  private resetCalculateOptions(): void {
    let applianceTypes = this.state.data.applianceTypes;
    applianceTypes?.forEach(item => {
      item.appliances.forEach(appliance => (appliance.approxUnitsPerMonth = 0));
      // item.isVisible = false;
    });
    this.updateStateData({applianceTypes});
  }

  private onResetValues(): void {
    let applianceTypes = this.state.data.applianceTypes;
    applianceTypes?.forEach(item => {
      item.appliances.forEach(appliance => {
        appliance.approxUnitsPerMonth = 0;
        appliance.numberOfEquipments = 0;
        appliance.averageHoursPerDay = 0;
      });
    });
    this.updateStateData({applianceTypes, energyCharges: 0});
  }

  protected unloadComponent() {
    this.onResetValues();
  }

  private onCategoryChange(tariff_cat_id: React.ReactText) {
    const item = this.tariffPlans.find(
      item => item.tariff_cat_id == tariff_cat_id,
    );
    this.updateStateData({tariffPlan: item});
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

  private calculateEnergyCharges(units: number): Promise<any> {
    this.setState({inProgress: true});
    const {tariffPlan} = this.state.data;
    return this.dataService
      .getEnergyChargesForTariff(
        tariffPlan?.tariff_cat_id as any,
        parseInt(units as any),
      )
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
            energyCharges: response.energycharges,
          });
          this.setState({inProgress: false});
        }
        return Promise.resolve(response);
      });
  }
}
