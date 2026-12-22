import React from 'react';
import {ActivityIndicator, FlatList, SafeAreaView} from 'react-native';
import {OutageService} from '../../../../../../business/api/OutageService';
import UserContext from '../../../../../../context/UserContext';
import {BaseScreenComponent} from '../../../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {
  Icon,
  Text,
  TouchableOpacity,
  View,
} from '../../../../../../core/theme/Themed';
import {
  GetLabelAndValueByHierarchy,
  ObjectArraySort,
} from '../../../../../../core/utility/Utilities';
import {Geti18Name} from '../../../../../../i18n/i18n';
import {
  GetEmployeeHomeButtonScreenHeaderStyle,
  GetEmployeeStackOptions,
} from '../../../../../../navigation/NavigationUtilityFunctions';
import {Styles} from './OutageListScreenStyle';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface OutageData {
  count: number;
  entity_id: number;
  entity_name: string;
  officetype: number;
}
interface screenDataModel extends ScreenDataModel {
  outageData?: Array<OutageData>;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
  stateRoute?: Array<{
    officetype: string;
    Entityid: string;
    label: string;
    isActive: boolean;
  }>;
  pageNo?: number;
  loadingMore?: boolean;
}
export class OutageListScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private outageService: OutageService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, Geti18Name('Outages')),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {
      sortOrder: 'asc',
      pageNo: 0,
    });
    this.outageService = new OutageService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getOutagesList();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        {this.renderHeader()}
        {this.renderOutagesList()}
      </SafeAreaView>
    );
  }

  private renderHeader(): React.ReactNode {
    const {sortBy, sortOrder} = this.state.data;
    const {label, key} = this.props.route.params.selection;
    return (
      <View style={{flexDirection: 'column', width: '100%'}}>
        <View
          style={{
            flexDirection: 'row',
            width: '100%',
          }}>
          <TouchableOpacity
            style={[Styles.connectionDataHeader, {flex: 2}]}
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
          <TouchableOpacity style={Styles.connectionDataHeader}>
            <Text type="L" style={{color: ColorTheme.WHITE}}>
              {Geti18Name('Count')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  private renderOutagesList() {
    const {key} = this.props.route.params.selection;

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
          paddingHorizontal: 5,
        }}>
        <FlatList
          data={this.state.data.outageData}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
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
                this.onOutage(item);
              }}>
              <Text style={[Styles.connectionDataText, {flex: 2}]}>
                {(item as any)[key]}
              </Text>
              <Text style={Styles.connectionDataText}>{item.count}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 20,
              }}>
              <Text type="T">
                {Geti18Name('Outages_Note.No power outages')}
              </Text>
            </View>
          }
          onEndReached={this.handleLoadMore}
          onEndReachedThreshold={0.5}
          initialNumToRender={10}
          ListFooterComponent={this.renderFooter}
          style={{
            paddingBottom: 10,
          }}
        />
      </View>
    );
  }

  handleLoadMore = () => {
    const {pageNo, loadingMore} = this.state.data;
    if (!pageNo || pageNo == -1 || loadingMore) {
      return;
    }
    this.updateStateData({loadingMore: true});
    this.getOutagesList(false);
  };

  renderFooter = () => {
    if (!this.state.data.loadingMore) return null;

    return (
      <View
        style={{
          position: 'relative',
          width: '100%',
          height: 60,
          paddingVertical: 20,
          borderTopWidth: 1,
          marginTop: 10,
          marginBottom: 10,
          borderColor: ColorTheme.GRAY_LIGHT,
          backgroundColor: 'transparent',
        }}>
        <ActivityIndicator
          color={ColorTheme.BLUE}
          size="large"
          style={{flex: 1}}
        />
      </View>
    );
  };

  private getOutagesList(clearData = true) {
    const {officetype, Entityid} = this.props.route.params.selection;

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
          let {outageData: OutageData} = this.state.data;
          if (clearData) {
            OutageData = response.OutageData;
          } else {
            OutageData?.push(...response.OutageData);
          }
          this.updateStateData({
            outageData: OutageData,
            pageNo: response.pageNo,
          });
        }
      });
  }

  private sortList(sortByChange: string, sortOrderChange: 'asc' | 'desc') {
    const {outageData, sortOrder} = this.state.data;
    if (sortOrderChange == sortOrder) {
      sortOrderChange = sortOrderChange == 'asc' ? 'desc' : 'asc';
    }
    const list = outageData?.sort(
      ObjectArraySort(sortByChange as string, sortOrderChange as any),
    );
    this.updateStateData({
      outageData: list,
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

  private onOutage(item: any) {
    let selection: any = {
      officetype: item.officetype,
      Entityid: item.entity_id,
    };

    if (item.officetype == 6) {
      this.props.navigation.push('EmployeeListOutagesScreen', {
        selection,
      });
    } else {
      selection = {
        ...selection,
        ...GetLabelAndValueByHierarchy(item),
      };
      this.props.navigation.push('OutageListScreen', {
        selection,
      });
    }
  }
}
