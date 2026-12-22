import React from 'react';
import {Alert, FlatList, RefreshControl} from 'react-native';

import {Styles} from './ComplaintsScreenStyle';
import UserContext from '../../../context/UserContext';

import {
  GetBottomTabScreenHeaderStyle,
  GetHeaderStyle,
} from '../../../navigation/NavigationUtilityFunctions';
import I18n from 'i18n-js';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ComplaintService} from '../../../business/api/ComplaintService';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {GetStatusColor} from '../../../core/utility/Utilities';
import {BaseScreenStyle} from '../../../core/theme/StyledText';
import {ERROR_MESSAGE} from '../../../business/constants/ErrorMessages';
import {BaseScreenComponentNoFeedback} from '../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  complaints: Array<{
    category: string;
    createdate: string;
    pgrsdocketno: string;
    mobile_no: string;
    status: string;
    status_description: string;
    sub_category: string;
  }>;
}
export class ComplaintsScreen extends BaseScreenComponentNoFeedback<screenDataModel> {
  private complaintService: ComplaintService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    // headerRight: GetBottomTabScreenHeaderStyle(navigation, route).headerRight,
    ...GetHeaderStyle(
      navigation,
      route,
      true,
      Geti18Name('Complaints'),
      GetBottomTabScreenHeaderStyle(navigation, route).headerRight,
    ),
  });

  constructor(props: any) {
    super(props, {complaints: [] as any});
    this.complaintService = new ComplaintService();
  }

  protected loadData(): Promise<any> {
    return this.getComplaints();
  }

  protected renderScreen(): React.ReactNode {
    return <View style={Styles.container}>{this.renderComplaints()}</View>;
  }

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  private renderComplaints(): React.ReactNode {
    const {complaints} = this.state.data;
    return (
      <View style={{flex: 1}}>
        <FlatList
          data={complaints}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{elevation: 5}}>{this.renderComplaint(item)}</View>
          )}
          ListEmptyComponent={this.renderEmptyComplaints() as any}
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              colors={[ColorTheme.BLUE]}
              onRefresh={() => {
                this.setState({inProgress: true});
                this.loadData().then(() => {
                  this.setState({inProgress: false});
                });
              }}
            />
          }
        />

        <View
          style={{
            width: '100%',
            ...BaseStyle.BaseCenterAlignment,
            marginBottom: 10,
          }}>
          <TouchableOpacityButton
            text={Geti18Name('Complaints_Screen.Register New Complaint')}
            onPress={() => this.onCreateComplaint()}></TouchableOpacityButton>
        </View>
      </View>
    );
  }

  private renderComplaint(item: any): React.ReactNode {
    return (
      <ShadowView
        style={{
          flex: 1,
          flexDirection: 'column',
          marginHorizontal: 5,
          marginVertical: 2,
          paddingHorizontal: 5,
          paddingVertical: 10,
          borderRadius: 6,
        }}>
        <View
          style={{
            flex: 1,
            flexDirection: 'row',
            minHeight: 20,
            paddingLeft: 5,
            elevation: 5,
          }}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Category')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.category}</Text>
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Subcategory')}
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
              {item.sub_category}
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Complaint ID')}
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
              {item.ccccomplaintid}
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Docket')}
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
              {item.docketno || '-'}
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Created')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.createdate}</Text>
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Updated')}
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
              {item.updated_time}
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Status')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text style={{color: GetStatusColor(item.current_state || item.status)}}>
              {item.current_state || item.status}
            </Text>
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
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Description')}
            </Text>
          </View>
          <View
            style={{
              flex: 1.5,
              borderLeftWidth: 0.5,
              borderColor: ColorTheme.GRAY_LIGHT,
              paddingLeft: 10,
            }}>
            <Text
              style={{
                color: ColorTheme.GRAY_DARK,
                fontSize: 15,
              }}>
              {item.status_description}
            </Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyComplaints(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          alignSelf: 'center',
          width: '95%',
          marginVertical: 10,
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
            {Geti18Name('Complaints_Screen.No complaints')}
          </Text>
        </View>
      </ShadowView>
    );
  }

  private getComplaints() {
    const {defaultAccountNumber, CustomerData} = this.context.user || {};
    const accountId = defaultAccountNumber || '';
    const mobileNumber = CustomerData?.phoneno;
    if (!mobileNumber) {
      return Promise.resolve();
    }
    return this.complaintService
      .getComplaintHistoryOnMob(accountId, mobileNumber)
      .then((response: any) => {
        if (
          response &&
          !response.error &&
          response.InProgress &&
          response.Resolved
        ) {
          let complaints = [];
          if (response.InProgress && response.InProgress.length) {
            complaints.push(...response.InProgress);
          }
          if (response.Resolved && response.Resolved.length) {
            complaints.push(...response.Resolved);
          }
          this.updateStateData({complaints});
        }
        return Promise.resolve();
      })
      .catch(() => Promise.resolve());
  }

  private onCreateComplaint() {
    const {defaultAccountNumber} = this.context.user;
    if (!defaultAccountNumber) {
      Alert.alert('Account Error', ERROR_MESSAGE.NO_ACC_ERROR, [
        {
          text: 'CANCEL',
          onPress: () => {
            return;
          },
          style: 'cancel',
        },
        {
          text: 'Create account',
          onPress: () => {
            this.navigateTo('AuthStack', {
              screen: 'HomeNavigator',
              params: {
                screen: 'AddAccountScreen',
                params: {},
              },
            });
          },
        },
      ]);
    } else {
      this.navigateTo('AuthStack', {
        screen: 'ComplaintsNavigator',
        params: {
          screen: 'CreateComplaintScreen',
          params: {},
        },
      });
    }
  }
}
