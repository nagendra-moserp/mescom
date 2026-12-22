import React from 'react';
import {SafeAreaView, ScrollView} from 'react-native';

import UserContext from '../../../../../../context/UserContext';

import {Styles} from './ComplaintListScreenStyle';
import {GetEmployeeStackOptions} from '../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../navigation/NavigationUtilityFunctions';
import I18n from 'i18n-js';
import {ComplaintService} from '../../../../../../business/api/ComplaintService';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {
  ObjectArraySort,
  GetLabelAndValueByHierarchy,
} from '../../../../../../core/utility/Utilities';
import {
  View,
  Text,
  TouchableOpacity,
  Icon,
} from '../../../../../../core/theme/Themed';
import {BaseScreenComponentNoFeedback} from '../../../../../../core/components/base-screen/BaseScreenComponentNoFeedback';
import {Geti18Name} from '../../../../../../i18n/i18n';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface ComplaintEmployee {
  count: number;
  entity_name: string;
  entity_id: number;
  officetype: number;
  status: number;
  flag: number;
}
interface screenDataModel extends ScreenDataModel {
  type?: string;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
  ComplaintEmployee?: Array<ComplaintEmployee>;
}
export class ComplaintListScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private complaintService: ComplaintService;
  declare context: React.ContextType<typeof UserContext>;

  static contextType = UserContext;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, Geti18Name('Complaints')),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });
  constructor(props: any) {
    const {type} = props.route.params;
    super(props, {type: type ? type : 'opened'});
    this.complaintService = new ComplaintService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getComplaintsList(this.state.data.type as any);
  }

  protected renderScreen(): React.ReactNode {
    const {isLoop} = this.props.route.params;
    return (
      <SafeAreaView style={Styles.container}>
        {isLoop == undefined && this.renderComplaintHeader()}
        {this.renderHeader()}
        {this.renderComplaints()}
      </SafeAreaView>
    );
  }

  private renderComplaintHeader(): React.ReactNode {
    const {type} = this.state.data;

    return (
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: ColorTheme.AUTH_BLUE,
          justifyContent: 'center',
        }}>
        <TouchableOpacity
          onPress={() => {
            this.updateStateData({type: 'opened'});
            this.getComplaintsList('opened');
          }}
          style={{
            flex: 1,
            alignItems: 'center',
            minHeight: 40,
            justifyContent: 'flex-end',
            paddingBottom: 5,
            borderBottomColor:
              type != 'closed' ? ColorTheme.WHITE : ColorTheme.AUTH_BLUE,
            borderBottomWidth: 2,
          }}>
          <Text
            type="T"
            style={{
              color: ColorTheme.WHITE,
              // textDecorationLine:
              //     type != 'closed' ? 'underline' : 'none',

              opacity: type != 'closed' ? 1 : 0.5,
            }}>
            {Geti18Name('Open Complaints')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            this.updateStateData({type: 'closed'});
            this.getComplaintsList('closed');
          }}
          style={{
            flex: 1,
            alignItems: 'center',
            minHeight: 40,
            justifyContent: 'flex-end',
            paddingBottom: 5,
            borderBottomColor:
              type == 'closed' ? ColorTheme.WHITE : ColorTheme.AUTH_BLUE,
            borderBottomWidth: 2,
          }}>
          <Text
            type="T"
            style={{
              color: ColorTheme.WHITE,
              // textDecorationLine:
              //     type == 'closed' ? 'underline' : 'none',

              opacity: type == 'closed' ? 1 : 0.5,
            }}>
            {Geti18Name('Closed Complaints')}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  private renderHeader(): React.ReactNode {
    const {sortBy, sortOrder} = this.state.data;
    const {label, key} = this.props.route.params.selection;
    return (
      <View style={{flexDirection: 'row'}}>
        <TouchableOpacity
          style={Styles.complaintDataHeader}
          onPress={() => {
            this.sortList(key, sortOrder as 'asc' | 'desc');
          }}>
          <Text
            type="L"
            style={{
              color: ColorTheme.WHITE,
              textDecorationLine: 'underline',
            }}>
            {Geti18Name(label)}
          </Text>
          {sortBy == key && this.renderSortIcon()}
        </TouchableOpacity>
        <TouchableOpacity
          style={Styles.complaintDataHeader}
          onPress={() => {
            this.sortList('count', sortOrder as 'asc' | 'desc');
          }}>
          <Text
            type="L"
            style={{
              color: ColorTheme.WHITE,
              textDecorationLine: 'underline',
            }}>
            {Geti18Name('Count')}
          </Text>
          {sortBy == 'count' && this.renderSortIcon()}
        </TouchableOpacity>
      </View>
    );
  }

  private renderComplaints() {
    const {key} = this.props.route.params.selection;

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
        }}>
        <ScrollView style={{flex: 1, height: '100%', paddingHorizontal: 10}}>
          {this.state.data.ComplaintEmployee?.map((item, index) => {
            const isCorporate = item.officetype == 1;
            return (
              <TouchableOpacity
                key={index}
                style={{
                  marginTop: 5,
                  flexDirection: 'row',
                  backgroundColor: isCorporate
                    ? ColorTheme.GRAY_DARK
                    : ColorTheme.BLUE,
                  borderRadius: 4,
                  minHeight: 40,
                  alignItems: 'center',
                }}
                disabled={isCorporate as boolean}
                onPress={() => {
                  this.onComplaint(item);
                }}>
                <Text style={Styles.connectionDataText}>
                  {(item as any)[key]}
                </Text>
                <Text style={Styles.connectionDataText}>{item.count}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  private sortList(sortByChange: string, sortOrderChange: 'asc' | 'desc') {
    const {ComplaintEmployee, sortOrder} = this.state.data;
    if (sortOrderChange == sortOrder) {
      sortOrderChange = sortOrderChange == 'asc' ? 'desc' : 'asc';
    }
    const list = ComplaintEmployee?.sort(
      ObjectArraySort(sortByChange as string, sortOrderChange as any),
    );
    this.updateStateData({
      ComplaintEmployee: list,
      sortBy: sortByChange,
      sortOrder: sortOrderChange,
    });
  }

  private renderSortIcon() {
    const {sortOrder} = this.state.data;
    if (sortOrder == 'asc' || sortOrder == 'desc') {
      return (
        <Icon
          style={{
            marginHorizontal: 5,
            color: ColorTheme.WHITE,
          }}
          type="Entypo"
          name={`chevron-small-${sortOrder == 'asc' ? 'up' : 'down'}`}
        />
      );
    }
  }

  private onComplaint(item: any) {
    let selection: any = {
      officetype: item.officetype,
      Entityid: item.entity_id,
    };
    if (item.officetype == 6) {
      this.props.navigation.push('EmployeeComplaintsScreen', {
        selection,
        type: this.state.data.type,
      });
    } else {
      selection = {
        ...selection,
        ...GetLabelAndValueByHierarchy(item),
      };
      this.props.navigation.push('ComplaintListScreen', {
        selection,
        isLoop: true,
        type: this.state.data.type,
      });
    }
  }

  private getComplaintsList(type: string) {
    const {officetype, Entityid} = this.props.route.params.selection || {};

    const request = {
      staff_mobileno: this.context.user?.CustomerData?.phoneno,
      officetype,
      Entityid: Entityid,
      status: type == 'opened' ? 0 : 1,
    };
    return this.complaintService
      .getComplaintsByEmployee(request as any)
      .then((response: any) => {
        if (response && !response.error && Array.isArray(response.ComplaintEmployee)) {
          this.updateStateData({
            ComplaintEmployee: response.ComplaintEmployee,
          });
        }
      })
      .catch(() => Promise.resolve());
  }
}
