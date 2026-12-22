import React from 'react';
import {FlatList, SafeAreaView} from 'react-native';

import UserContext from '../../../../../context/UserContext';
import {Styles} from './EmployeeOutagesScreenStyle';
import {GetEmployeeBottomTabScreenHeaderStyle} from '../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {OutageService} from '../../../../../business/api/OutageService';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../../core/theme/StyledText';
import {Contact} from '../../../../../core/constants/AppConstants';
import {BaseScreenComponentNoFeedback} from '../../../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {Geti18Name} from '../../../../../i18n/i18n';
import {HeaderComponent} from '../../../../../business/components/header/header';

interface OutageData {
  count: number;
  entity_id: number;
  entity_name: string;
  officetype: number;
}
interface screenDataModel extends ScreenDataModel {
  selectedDate?: Date;
  outageList?: Array<OutageData>;
}
export class EmployeeOutagesScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private outageService: OutageService;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      false,
      Geti18Name('Outages'),
      undefined,
      true,
    ),
    ...GetEmployeeBottomTabScreenHeaderStyle(navigation, route),
  });

  outageDates: Array<Date>;
  flatList: any;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {selectedDate: new Date(), outageList: []});
    this.outageService = new OutageService();
    this.isEmployee = true;
    this.outageDates = [];
  }

  protected loadData(): Promise<any> {
    return this.getOutages();
  }

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <HeaderComponent
          leftHeader={Geti18Name('Outages')}
          navigation={this.props.navigation}></HeaderComponent>
        <ShadowView
          style={{
            marginVertical: 5,
            marginHorizontal: 5,
            width: '95%',
            alignItems: 'center',
            alignSelf: 'center',
          }}>
          <Text type={'B'}>{Geti18Name('Outages_Note.1')}</Text>
          <Text type={'B'}>{Geti18Name('Outages_Note.2')}</Text>
        </ShadowView>
        {this.renderOutages()}
        <View
          style={{
            position: 'absolute',
            bottom: '3%',
            height: 40,
            elevation: 5,
            borderBottomColor: ColorTheme.GRAY_DARK,
            alignItems: 'center',
            justifyContent: 'center',
            // left: '6%',
            marginHorizontal: '12%',
            shadowOffset: {
              width: 0,
              height: 1,
            },
            shadowOpacity: 0.2,
            shadowRadius: 2,
          }}>
          <View>{this.renderDateSlider()}</View>
        </View>
      </SafeAreaView>
    );
  }

  private renderOutages(): React.ReactNode {
    const outages = this.state.data.outageList?.filter((item: any) => {
      const day = item.outage_to.substring(0, 2);
      const month = item.outage_to.substring(3, 5);
      const year = item.outage_to.substring(6, 10);
      const meridian = item.outage_to.substring(17);
      const hours =
        Number(item.outage_to.substring(11, 13)) + (meridian == 'PM' ? 12 : 0);
      const minutes = item.outage_to.substring(14, 16);
      const fromDay = item.outage_from.substring(0, 2);
      const fromMonth = item.outage_from.substring(3, 5);
      const fromYear = item.outage_from.substring(6, 10);
      const fromMeridian = item.outage_from.substring(17);
      const fromHours =
        Number(item.outage_from.substring(11, 13)) +
        (fromMeridian == 'PM' ? 12 : 0);
      const fromMinutes = item.outage_from.substring(14, 16);
      const fromDate = new Date(
        fromYear,
        fromMonth - 1,
        fromDay,
        fromHours,
        fromMinutes,
      );
      const date = new Date(year, month - 1, day, hours, minutes);
      return (
        this.state.data.selectedDate &&
        item.outage_to &&
        item.outage_from &&
        new Date(date).valueOf() > this.state.data.selectedDate.valueOf() &&
        (new Date(fromDate).valueOf() <
          this.state.data.selectedDate.valueOf() ||
          new Date(fromDate).getDate() ==
            this.state.data.selectedDate.getDate())
      );
    });
    return (
      <View
        style={{
          alignItems: 'center',
        }}>
        <FlatList
          data={outages}
          style={{width: '95%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View
              style={{
                marginVertical: 5,
                marginBottom:
                  index == (outages as Array<any>)?.length - 1 ? 120 : 0,
              }}>
              {this.renderOutage(item)}
            </View>
          )}
          ListEmptyComponent={this.renderEmptyOutage() as any}
        />
      </View>
    );
  }

  private renderOutage(item: any): React.ReactNode {
    return (
      <ShadowView
        style={{
          flex: 1,
          flexDirection: 'column',
          marginHorizontal: 5,
          paddingHorizontal: 10,
          paddingVertical: 10,
          borderRadius: 6,
        }}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Outage Type')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {Geti18Name(item.outage_type)}
            </Text>
          </View>
        </View>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('From')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.outage_from}
            </Text>
          </View>
        </View>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('To')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.outage_to}</Text>
          </View>
        </View>
        <View
          style={{
            flexGrow: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Affected Area')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.area_affected}
            </Text>
          </View>
        </View>

        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {Geti18Name('Reason')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.outage_reason}
            </Text>
          </View>
        </View>

        {/* <View
                    style={{
                        flex: 1,
                        flexDirection: 'row',
                        minHeight: 20,
                        paddingLeft: 5,
                    }}
                >
                    <View style={{ flex: 1 }}></View>
                    <View
                        style={{
                            flex: 1.5,
                            borderLeftWidth: 0.5,
                            borderColor: ColorTheme.GRAY_LIGHT,
                            paddingLeft: 10,
                        }}
                    >
                        <TouchableOpacityButton
                            textStyle={{ color: ColorTheme.BLUE, fontSize: 14 }}
                            style={{
                                backgroundColor: 'transparent',
                                height: 30,
                                width: 80,
                                borderWidth: 1,
                                borderColor: ColorTheme.BLUE,
                            }}
                            disabled={this.state.inProgress}
                            text={'Deactivate'}
                            onPress={() => this.onDeactivate(item.outageid)}
                        ></TouchableOpacityButton>
                    </View>
                </View> */}
      </ShadowView>
    );
  }

  private renderEmptyOutage(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          width: '95%',
          margin: 10,
          borderRadius: 6,
          padding: 10,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>
            {Geti18Name('Outages_Note.No power outages')}
          </Text>
        </View>
      </ShadowView>
    );
  }

  private renderDateSlider(): React.ReactNode {
    const today = new Date();
    this.outageDates = [];
    let dateIndex = 0;
    const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    for (
      let i = today.getDate();
      i <= lastDay.getDate() && dateIndex < 7;
      i++
    ) {
      const next = new Date();
      next.setDate(today.getDate() + dateIndex);
      this.outageDates.push(next);
      dateIndex++;
      if (dateIndex == 7) {
        break;
      }
    }

    if (dateIndex < 7) {
      let year = today.getFullYear();
      let month = today.getMonth();
      if (month == 11) {
        month = 0;
        year++;
      } else {
        month++;
      }
      for (let i = 1; dateIndex < 7; i++) {
        this.outageDates.push(new Date(year, month, i, 0, 0, 0, 0));
        dateIndex++;
      }
    }

    const renderItem = ({item}: {item: Date}) => {
      const date = item.getDate();
      const backgroundColor =
        date === this.state.data.selectedDate?.getDate()
          ? ColorTheme.BLUE
          : ColorTheme.WHITE;
      const color =
        date === this.state.data.selectedDate?.getDate()
          ? ColorTheme.WHITE
          : ColorTheme.GRAY_DARK;
      return (
        <TouchableOpacity
          onPress={() => this.updateStateData({selectedDate: item})}
          style={[
            {
              height: '100%',
              width: 40,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor,
            },
          ]}>
          <Text style={{color}}>{item.getDate()}</Text>
        </TouchableOpacity>
      );
    };

    return (
      <FlatList
        ref={ref => (this.flatList = ref)}
        data={this.outageDates}
        horizontal
        renderItem={renderItem}
        keyExtractor={item => item.getDate().toString()}
        extraData={this.state.data.selectedDate}
      />
    );
  }

  private getOutages() {
    const request = {
      staff_mobileno: this.context.user.CustomerData.phoneno,
      officetype: this.context.user.employeeData.officetype,
      Entityid: this.context.user.employeeData.Entityid,
    };
    return this.outageService
      .getOutagesByOffice(request)
      .then((response: any) => {
        // console.log('getOutagesByOffice', response);
        if (response.OutageData) {
          this.updateStateData({outageList: response.OutageData});
        }
      });
  }

  // private onDeactivate(outageiId: string) {
  //     return this.outageService
  //         .deactivateOutage(outageiId)
  //         .then((response: any) => {
  //             // console.log('deactivateOutage', response);
  //             return this.getOutages();
  //         });
  // }
}
