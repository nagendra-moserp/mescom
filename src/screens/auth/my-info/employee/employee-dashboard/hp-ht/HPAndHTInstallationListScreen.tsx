import React from 'react';
import {SafeAreaView, ScrollView} from 'react-native';

import UserContext from '../../../../../../context/UserContext';
import {Styles} from './HPAndHTInstallationListcreenStyle';

import {GetEmployeeStackOptions} from '../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../navigation/NavigationUtilityFunctions';
import I18n from 'i18n-js';
import {BaseScreenComponent} from '../../../../../../core/components/base-screen/BaseScreenComponent';
import {InstallationService} from '../../../../../../business/api/InstallationService';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {
  Icon,
  Text,
  TouchableOpacity,
  View,
} from '../../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {
  GetLabelAndValueByHierarchy,
  ObjectArraySort,
} from '../../../../../../core/utility/Utilities';
import {Geti18Name} from '../../../../../../i18n/i18n';

interface Disconnection {
  amountdue: string;
  count: number;
  entity_id: number;
  entity_name: string;
  officetype: number;
}
interface screenDataModel extends ScreenDataModel {
  HTInstallations?: Array<Disconnection>;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
}
export class HPAndHTInstallationListScreen extends BaseScreenComponent<screenDataModel> {
  private installationService: InstallationService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, (route.params as any).name),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {sortOrder: 'asc'});
    this.installationService = new InstallationService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getInstallationList();
  }

  protected renderScreen(): React.ReactNode {
    const {sortBy, sortOrder} = this.state.data;
    const {label, key} = this.props.route.params.selection;

    return (
      <SafeAreaView style={Styles.container}>
        <View style={{flexDirection: 'row'}}>
          <TouchableOpacity
            style={Styles.connectionDataHeader}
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
            style={Styles.connectionDataHeader}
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
        {this.renderPendingConnectionList()}
      </SafeAreaView>
    );
  }

  private renderPendingConnectionList() {
    const {key, type} = this.props.route.params.selection;

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
        }}>
        <ScrollView style={{flex: 1, height: '100%', paddingHorizontal: 10}}>
          {this.state.data.HTInstallations?.map((item, index) => {
            return (
              <TouchableOpacity
                key={index}
                style={{
                  marginTop: 5,
                  flexDirection: 'row',
                  backgroundColor: ColorTheme.BLUE,
                  borderRadius: 4,
                  minHeight: 40,
                  alignItems: 'center',
                }}
                onPress={() => {
                  this.onInstallationList(item, type);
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

  private getInstallationList() {
    const {officetype, Entityid, type} = this.props.route.params.selection;

    const request = {
      staff_mobileno: this.context.user.CustomerData.phoneno,
      officetype,
      Entityid,
    };
    return this.installationService
      .getInstallationsDataForEmployee(request, type)
      .then((response: any) => {
        // console.log('getInstallationsDataForEmployee', type, response);
        if (!response.error) {
          this.updateStateData({
            HTInstallations:
              response.HTInstallations || response.FortyHPInstallations,
          });
        }
      });
  }

  private sortList(sortByChange: string, sortOrderChange: 'asc' | 'desc') {
    const {HTInstallations: disconnectionList, sortOrder} = this.state.data;
    if (sortOrderChange == sortOrder) {
      sortOrderChange = sortOrderChange == 'asc' ? 'desc' : 'asc';
    }
    const list = disconnectionList?.sort(
      ObjectArraySort(sortByChange as string, sortOrderChange as any),
    );
    this.updateStateData({
      HTInstallations: list,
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

  private onInstallationList(
    item: any,
    type:
      | 'GetHTInstallationsDataForEmployee'
      | 'GetFortyHPInstallationsDataForEmployee',
  ) {
    let selection: any = {
      officetype: item.officetype,
      Entityid: item.entity_id,
      type,
    };
    if (item.officetype == 6) {
      this.props.navigation.push('InstallationListByEntityIdScreen', {
        selection,
        name: this.props.route.params.name,
      });
    } else {
      selection = {...selection, ...GetLabelAndValueByHierarchy(item)};
      this.props.navigation.push('HPAndHTInstallationListScreen', {
        selection,
      });
    }
  }
}
