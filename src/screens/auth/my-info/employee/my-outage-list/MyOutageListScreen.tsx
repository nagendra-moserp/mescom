import React from 'react';
import {FlatList, SafeAreaView} from 'react-native';
import {OutageService} from '../../../../../business/api/OutageService';
import {HeaderComponent} from '../../../../../business/components/header/header';

import UserContext from '../../../../../context/UserContext';
import {BaseScreenComponentNoFeedback} from '../../../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseStyle} from '../../../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../../core/theme/StyledText';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {Geti18Name} from '../../../../../i18n/i18n';
import {
  GetEmployeeBottomTabScreenHeaderStyle,
  GetEmployeeStackOptions,
} from '../../../../../navigation/NavigationUtilityFunctions';
import {Styles} from './MyOutageListScreenStyle';

interface screenDataModel extends ScreenDataModel {
  selectedDate?: Date;
  outageList?: [];
}
export class MyOutageListScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private outageService: OutageService;
  outageDates: Array<Date>;
  flatList: any;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      false,
      Geti18Name('My Outages'),
      undefined,
      true,
    ),
    ...GetEmployeeBottomTabScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {selectedDate: new Date(), outageList: []});
    this.outageService = new OutageService();
    this.outageDates = [];
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getMyOutages();
  }

  protected renderScreen(): React.ReactNode {
    const isOutageDisabled =
      this.context.user.employeeData.officetype != 5 &&
      this.context.user.employeeData.officetype != 6;
    return (
      <SafeAreaView style={Styles.container}>
        <HeaderComponent
          leftHeader={Geti18Name('My Outages')}
          navigation={this.props.navigation}></HeaderComponent>
        {this.renderOutages()}
        <View
          style={{
            position: 'absolute',
            bottom: '14%',
            right: 20,
          }}>
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: isOutageDisabled
                ? ColorTheme.GRAY_DARK
                : ColorTheme.BLUE,
              ...BaseStyle.BaseCenterAlignment,
              elevation: 5,
            }}
            disabled={isOutageDisabled}
            onPress={() => {
              this.onCreateOutage();
            }}>
            <Icon type="Ionicons" name="md-add" color={ColorTheme.WHITE} />
          </TouchableOpacity>
        </View>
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
          style={{width: '95%', marginBottom: 50}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View
              style={{
                marginVertical: 5,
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
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
          }}>
          <View style={{flex: 1}}></View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <TouchableOpacityButton
              textStyle={{color: ColorTheme.BLUE, fontSize: 14}}
              style={{
                backgroundColor: 'transparent',
                height: 30,
                width: 80,
                borderWidth: 1,
                borderColor: ColorTheme.BLUE,
              }}
              disabled={this.state.inProgress}
              text={'Deactivate'}
              onPress={() =>
                this.onDeactivate(item.outageid)
              }></TouchableOpacityButton>
          </View>
        </View>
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

  private getMyOutages() {
    return this.outageService
      .getOutagesSubmittedByEmployee(this.context.user.CustomerData.phoneno)
      .then((response: any) => {
        // console.log('getOutagesSubmittedByEmployee', response);
        if (response.outages) {
          this.updateStateData({outageList: response.outages});
        }
      });
  }

  private onCreateOutage() {
    this.navigateTo('AuthStack', {
      screen: 'EmployeeNavigator',
      params: {
        screen: 'CreateOutageScreen',
        params: {},
      },
    });
  }

  private onDeactivate(outageiId: string) {
    return this.outageService
      .deactivateOutage(outageiId)
      .then((response: any) => {
        // console.log('deactivateOutage', response);
        return this.getMyOutages();
      });
  }
}
