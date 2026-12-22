import React from 'react';
import {Animated, SafeAreaView} from 'react-native';

import {Styles} from './EmployeeListOutagesScreenStyle';
import {FlatList} from 'react-native-gesture-handler';
import I18n from 'i18n-js';
import UserContext from '../../../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../../../core/components/base-screen/BaseScreenComponent';
import {OutageService} from '../../../../../../../business/api/OutageService';
import {
  GetEmployeeHomeButtonScreenHeaderStyle,
  GetEmployeeStackOptions,
} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../../../i18n/i18n';
import {
  Icon,
  ShadowView,
  Text,
  View,
} from '../../../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../../../../core/theme/StyledText';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface Outage {
  outage_from: any;
  outage_to: any;
  outage_type: any;
  area_affected: any;
  outage_reason: any;
}
interface screenDataModel extends ScreenDataModel {
  selectedDate?: Date;
  outageList?: Array<Outage>;
  pageNo?: number;
  loadingMore?: boolean;
}
export class EmployeeListOutagesScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private outageService: OutageService;
  flatList: any;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, Geti18Name('Outages')),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });
  constructor(props: any) {
    super(props, {selectedDate: new Date(), outageList: []});
    this.outageService = new OutageService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getMyOutages();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        {this.renderOutages()}
      </SafeAreaView>
    );
  }

  private renderOutages(): React.ReactNode {
    return (
      <View
        style={{
          alignItems: 'center',
        }}>
        <FlatList
          data={this.state.data.outageList}
          style={{
            width: '95%',
          }}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <React.Fragment>{this.renderOutage(item)}</React.Fragment>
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
          marginVertical: 5,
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
              Outage Type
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
              {item.outage_type}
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
              From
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
              To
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
              Affected Area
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
              {item.area_affected || '-'}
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
              Reason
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

  private getMyOutages(clearData = true) {
    const {officetype, Entityid} = this.props.route.params.selection;
    const pageNo = this.state.data.pageNo as number;

    const request = {
      staff_mobileno: this.context.user.CustomerData.phoneno,
      officetype,
      Entityid,
      pageNo: clearData ? 0 : (this.state.data.pageNo as number),
    };
    return this.outageService
      .getOutageDataForEmployee(request)
      .then((response: any) => {
        // console.log('getOutageDataForEmployee', response);
        if (!response.error) {
          let {outageList} = this.state.data;

          const outageData = response.OutageData.map((item: any) => {
            item.animation = new Animated.Value(0);
            return item;
          });
          if (clearData) {
            outageList = outageData;
          } else {
            outageList?.push(...outageData);
          }
          this.updateStateData({
            outageList,
            pageNo: response.pageNo,
            loadingMore: false,
          });
        } else {
          this.updateStateData({
            loadingMore: false,
            pageNo: response.pageNo,
            outageList: [],
          });
        }
      });
  }

  // private onDeactivate(outageiId: string) {
  //     return this.outageService
  //         .deactivateOutage(outageiId)
  //         .then((response: any) => {
  //             // console.log('deactivateOutage', response);
  //             return this.getMyOutages();
  //         });
  // }
}
