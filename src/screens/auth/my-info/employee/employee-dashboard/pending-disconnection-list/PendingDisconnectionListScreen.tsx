import React from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import UserContext from '../../../../../../context/UserContext';
import {Styles} from './PendingDisconnectionListScreenStyle';

import {GetEmployeeStackOptions} from '../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../navigation/NavigationUtilityFunctions';
import I18n from 'i18n-js';

import {DisconnectionService} from '../../../../../../business/api/DisconnectionService';
import {BaseScreenComponent} from '../../../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {BaseStyle} from '../../../../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {
  View,
  Text,
  Icon,
  TouchableOpacity,
  ShadowView,
  CheckBox,
} from '../../../../../../core/theme/Themed';
import {
  ObjectArraySort,
  GetLabelAndValueByHierarchy,
} from '../../../../../../core/utility/Utilities';
import {Modal} from '../../../../../../core/components/modal/ModalComponent';
import {Geti18Name} from '../../../../../../i18n/i18n';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface Disconnection {
  amountdue: string;
  count: number;
  entity_id: number;
  entity_name: string;
  officetype: number;
}

interface iTariffPlan {
  tariff: string;
  selected: boolean;
}
interface screenDataModel extends ScreenDataModel {
  disconnectionList?: Array<Disconnection>;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
  stateRoute?: Array<{
    officetype: string;
    Entityid: string;
    label: string;
    isActive: boolean;
  }>;
  tariffPlans?: Array<iTariffPlan>;
  showFilterModal?: boolean;
  pageNo?: number;
  loadingMore?: boolean;
}
export class PendingDisconnectionListScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private disconnectionService: DisconnectionService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('Pending Disconnections'),
    ),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    // console.log('tariffPlans props', props.route.params.tariffPlans);
    super(props, {
      sortOrder: 'asc',
      tariffPlans: props.route.params.tariffPlans,
      showFilterModal: false,
      pageNo: 0,
    });
    this.disconnectionService = new DisconnectionService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getTariffCategories().then(() => {
      return this.getPendingDisconnectionList();
    });
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        {/* {this.renderStateRoute()} */}
        {this.renderFilterPopup()}
        {this.renderHeader()}
        {this.renderPendingConnectionList2()}
        <View style={{position: 'absolute', bottom: 20, right: 20}}>
          <TouchableOpacity
            style={{
              height: 50,
              width: 50,
              borderRadius: 25,
              backgroundColor: ColorTheme.BLUE,
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => {
              this.updateStateData({
                showFilterModal: true,
              });
            }}>
            <Icon
              name="filter"
              type="MaterialCommunityIcons"
              color={ColorTheme.WHITE}></Icon>
          </TouchableOpacity>
        </View>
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
          <TouchableOpacity
            style={Styles.connectionDataHeader}
            onPress={() => {
              this.sortList('amountdue', sortOrder as 'asc' | 'desc');
            }}>
            <Text
              type="L"
              style={{
                color: ColorTheme.WHITE,
                textDecorationLine: 'underline',
              }}>
              {Geti18Name('Amount')}
            </Text>
            {sortBy == 'amountdue' && this.renderSortIcon()}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  private renderFilterPopup(): React.ReactNode {
    const {tariffPlans} = this.state.data;

    return (
      <Modal
        visible={this.state.data.showFilterModal}
        callback={() => {
          this.updateStateData({
            showFilterModal: false,
          });
        }}>
        <View style={{flex: 1}}>
          <View
            style={{
              borderRadius: 6,
              paddingHorizontal: 20,
              paddingTop: 20,
              maxHeight: '85%',
            }}>
            <View
              style={{
                height: 40,
                paddingHorizontal: 10,
              }}>
              <Text type="L" style={{color: ColorTheme.BLUE}}>
                {Geti18Name('Bill.Tariff Options')}
              </Text>
            </View>
            <ScrollView>
              <View
                style={{
                  flexWrap: 'wrap',
                  flexDirection: 'row',
                  justifyContent: 'center',
                }}>
                {tariffPlans?.length &&
                  tariffPlans.map((item: any, index) => (
                    <View
                      key={index}
                      style={{
                        marginTop: 2,
                        paddingLeft: 5,
                        width: '50%',
                      }}>
                      {this.renderTariffOptions(item, index)}
                    </View>
                  ))}
              </View>
            </ScrollView>
          </View>
          <View
            style={{
              height: 40,
              marginTop: 30,
              paddingHorizontal: 10,
              flexDirection: 'row',
              justifyContent: 'space-around',
            }}>
            <TouchableOpacity
              style={{
                backgroundColor: ColorTheme.BLUE,
                width: '45%',
                height: 40,
                ...BaseStyle.BaseCenterAlignment,
                borderRadius: 6,
              }}
              onPress={() => this.onClearFilter()}>
              <Text
                style={{
                  color: ColorTheme.WHITE,
                  fontSize: 20,
                }}>
                {Geti18Name('Clear')}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                backgroundColor: ColorTheme.BLUE,
                width: '45%',
                height: 40,
                ...BaseStyle.BaseCenterAlignment,
                borderRadius: 6,
              }}
              onPress={() => this.onApplyFilter()}>
              <Text
                style={{
                  color: ColorTheme.WHITE,
                  fontSize: 20,
                }}>
                {Geti18Name('Apply')}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }
  private renderTariffOptions(account: any, index: number) {
    return (
      <ShadowView
        style={{
          marginVertical: 5,
          marginHorizontal: 5,
          paddingVertical: 10,
        }}>
        <TouchableOpacity
          style={{
            alignItems: 'center',
            flexDirection: 'row',
          }}
          onPress={() => this.onTariffSelect(account)}>
          <View style={{paddingHorizontal: 10, marginRight: 15}}>
            <CheckBox
              onPress={() => this.onTariffSelect(account)}
              selected={account.selected as boolean}></CheckBox>
          </View>

          <View style={{}}>
            <Text type="T">{account.tariff}</Text>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private onTariffSelect(tariff: any) {
    {
      const {tariffPlans} = this.state.data;
      const tariffMatched = tariffPlans?.map(item => {
        if (item.tariff == tariff.tariff) {
          item.selected = !item.selected;
        }
        return item;
      });
      this.updateStateData({
        tariffPlans: tariffMatched as any,
      });
    }
  }

  private onApplyFilter() {
    this.setState({inProgress: true});
    return this.getPendingDisconnectionList().then(() => {
      this.setState({inProgress: false});
      this.updateStateData({
        showFilterModal: false,
      });
    });
  }

  private onClearFilter() {
    const {tariffPlans} = this.state.data;
    const tariffMatched = tariffPlans?.map(item => {
      item.selected = false;
      return item;
    });
    this.updateStateData({
      tariffPlans: tariffMatched as any,
    });
  }

  private renderPendingConnectionList() {
    const {key} = this.props.route.params.selection;

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
        }}>
        <ScrollView style={{flex: 1, height: '100%', paddingHorizontal: 10}}>
          {this.state.data.disconnectionList?.map((item, index) => {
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
                  this.onPendingDisconnectionList(item);
                }}>
                <Text style={[Styles.connectionDataText, {flex: 2}]}>
                  {(item as any)[key]}
                </Text>
                <Text style={Styles.connectionDataText}>{item.count}</Text>
                <Text style={Styles.connectionDataText}>{item.amountdue}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  private renderPendingConnectionList2() {
    const {key} = this.props.route.params.selection;

    return (
      <View
        style={{
          width: '100%',
          flex: 1,
          paddingHorizontal: 5,
        }}>
        <FlatList
          data={this.state.data.disconnectionList}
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
                this.onPendingDisconnectionList(item);
              }}>
              <Text style={[Styles.connectionDataText, {flex: 2}]}>
                {(item as any)[key]}
              </Text>
              <Text style={Styles.connectionDataText}>{item.count}</Text>
              <Text style={Styles.connectionDataText}>{item.amountdue}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: 20,
              }}>
              <Text type="T">{Geti18Name('No Accounts')}</Text>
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
    this.getPendingDisconnectionList(false);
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

  private getPendingDisconnectionList(clearData = true) {
    const {officetype, Entityid} = this.props.route.params.selection;
    const {tariffPlans} = this.state.data;
    let tariff: Array<string> = [];
    if (tariffPlans && tariffPlans.length) {
      tariffPlans?.forEach(item => {
        if (item.selected) {
          tariff.push(item.tariff);
        }
      });
    }
    const request = {
      staff_mobileno: this.context.user.CustomerData.phoneno,
      officetype,
      Entityid,
      tariff: tariff.join(','),
      pageNo: clearData ? 0 : (this.state.data.pageNo as number),
    };
    return this.disconnectionService
      .getPendingDisconnectionListByEmployee(request)
      .then((response: any) => {
        // console.log('getPendingDisconnectionListByEmployee', response);
        if (!response.error) {
          let {disconnectionList} = this.state.data;
          if (clearData) {
            disconnectionList = response.DisconnectionList;
          } else {
            disconnectionList?.push(...response.DisconnectionList);
          }
          this.updateStateData({
            disconnectionList,
            pageNo: response.pageNo,
          });
        }
      });
  }

  private sortList(sortByChange: string, sortOrderChange: 'asc' | 'desc') {
    const {disconnectionList, sortOrder} = this.state.data;
    if (sortOrderChange == sortOrder) {
      sortOrderChange = sortOrderChange == 'asc' ? 'desc' : 'asc';
    }
    const list = disconnectionList?.sort(
      ObjectArraySort(sortByChange as string, sortOrderChange as any),
    );
    this.updateStateData({
      disconnectionList: list,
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

  private onPendingDisconnectionList(item: any) {
    let selection: any = {
      officetype: item.officetype,
      Entityid: item.entity_id,
    };
    const {tariffPlans} = this.state.data;

    if (item.MeterReaderCode) {
      selection.mrcode = item.MeterReaderCode;
      this.props.navigation.push('PendingDisconnectionListByMRCodeScreen', {
        selection,
        tariffPlans,
      });
    } else {
      selection = {
        ...selection,
        ...GetLabelAndValueByHierarchy(item),
      };
      this.props.navigation.push('PendingDisconnectionListScreen', {
        selection,
        tariffPlans,
      });
    }
  }

  private getTariffCategories() {
    if (this.state.data.tariffPlans?.length) {
      return Promise.resolve();
    } else {
      return this.disconnectionService
        .getTariffValuesForDisconnection()
        .then((response: any) => {
          // console.log('getTariffValuesForDisconnection', response);
          if (response && response.tariffinfo) {
            this.updateStateData({
              tariffPlans: response.tariffinfo,
            });
          }
        });
    }
  }
}
