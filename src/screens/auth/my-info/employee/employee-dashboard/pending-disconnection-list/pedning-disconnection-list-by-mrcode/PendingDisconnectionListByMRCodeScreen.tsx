import React from 'react';
import {
  ActivityIndicator,
  Animated,
  FlatList,
  SafeAreaView,
  ScrollView,
} from 'react-native';

import UserContext from '../../../../../../../context/UserContext';
import {Styles} from './PendingDisconnectionListByMRCodeStyle';
import {GetEmployeeStackOptions} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {DisconnectionService} from '../../../../../../../business/api/DisconnectionService';
import {BaseScreenComponent} from '../../../../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../../../../core/models/BaseScreenModel';
import {BaseStyle} from '../../../../../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../../../../../core/theme/Colors';
import {
  ShadowView,
  CheckBox,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  Icon,
} from '../../../../../../../core/theme/Themed';
import {ObjectArraySort} from '../../../../../../../core/utility/Utilities';
import {Modal} from '../../../../../../../core/components/modal/ModalComponent';
import {Geti18Name} from '../../../../../../../i18n/i18n';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface DisconnectionAccount {
  disconnectionlistid: number;
  accountid: string;
  RRNo: string;
  Sectioncode: string;
  AmountDue: string;
  MeterReaderCode: string;
  MeterReaderDay: string;
  MeterReaderSpotfolio: string;
  animation: any;
  isVisible: boolean;
  height: any;
  age: number;
  tariff: string;
  mrsportfolio: string;
}
interface iTariffPlan {
  tariff: string;
  selected: boolean;
}
interface screenDataModel extends ScreenDataModel {
  disconnectionList?: Array<DisconnectionAccount>;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
  searchAccountIdKeyword?: string;
  pageNo?: number;
  loadingMore?: boolean;
  tariffPlans?: Array<iTariffPlan>;
  showFilterModal?: boolean;
}
export class PendingDisconnectionListByMRCodeScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private disconnectionService: DisconnectionService;
  declare context: React.ContextType<typeof UserContext>;

  static contextType = UserContext;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('Pending Disconnections'),
    ),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });
  constructor(props: any) {
    super(props, {
      sortOrder: 'asc',
      pageNo: 0,
      loadingMore: false,
      tariffPlans: props.route.params.tariffPlans,
      showFilterModal: false,
    });
    this.disconnectionService = new DisconnectionService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getTariffCategories().then(() => {
      return this.getPendingDisconnectionLisByMRCode();
    });
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        {this.renderFilterPopup()}
        {this.renderSearch()}
        {this.renderHeader()}
        {this.renderPendingConnectionList()}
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
    return this.getPendingDisconnectionLisByMRCode().then(() => {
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

  private renderSearch(): React.ReactNode {
    return (
      <View
        style={{
          height: 45,
          flexDirection: 'row',
          paddingHorizontal: 20,
          paddingVertical: 2,
        }}>
        <View style={{flexGrow: 1}}>
          <TextInput
            maxLength={16}
            keyboardType={'default'}
            placeholder={Geti18Name('Account ID')}
            autoFocus={false}
            value={this.state.data.searchAccountIdKeyword}
            onChangeText={searchAccountIdKeyword =>
              this.updateStateData({searchAccountIdKeyword})
            }
          />
        </View>
        <TouchableOpacity
          style={{
            ...BaseStyle.BaseCenterAlignment,
            width: 40,
          }}>
          <Icon type="Feather" name="md-search" />
        </TouchableOpacity>
      </View>
    );
  }

  private renderHeader(): React.ReactNode {
    const {sortBy, sortOrder} = this.state.data;
    const {key} = this.props.route.params.selection;
    return (
      <View style={{flexDirection: 'row'}}>
        <View style={Styles.connectionDtaHeader}>
          <Text type="L" style={{color: ColorTheme.WHITE}}>
            {Geti18Name('Account ID')}
          </Text>
        </View>

        <TouchableOpacity
          style={Styles.connectionDtaHeader}
          // onPress={() => {
          //     this.sortList('AmountDue', sortOrder as 'asc' | 'desc');
          // }}
        >
          <Text type="L" style={{color: ColorTheme.WHITE}}>
            {Geti18Name('RR Number')}
          </Text>
          {/* {sortBy == 'AmountDue' && this.renderSortIcon()} */}
        </TouchableOpacity>
      </View>
    );
  }

  private renderPendingConnectionList() {
    return (
      <View
        style={{
          width: '100%',
          marginVertical: 1,
          paddingBottom: 20,
        }}>
        <FlatList
          data={this.state.data.disconnectionList?.filter(
            item =>
              !this.state.data.searchAccountIdKeyword ||
              item.accountid
                .toLocaleUpperCase()
                .indexOf(
                  this.state.data.searchAccountIdKeyword.toLocaleUpperCase() as string,
                ) != -1,
          )}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View
              style={{
                marginBottom: 2,
                alignSelf: 'center',
                width: '100%',
              }}>
              {this.renderAccounts(item, index)}
            </View>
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

  private renderAccounts(
    account: DisconnectionAccount,
    applianceTypeIndex: number,
  ): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <TouchableOpacity
          style={{
            backgroundColor: ColorTheme.BLUE,
            height: 35,
            paddingHorizontal: 10,
            borderRadius: 4,
            flexDirection: 'row',
            alignItems: 'center',
          }}
          onPress={() => {
            let disconnectionList = this.state.data.disconnectionList;
            disconnectionList?.forEach((item, index) => {
              if (item.accountid == account.accountid) {
                item.isVisible = !item.isVisible;
              } else {
                item.isVisible = false;
              }

              Animated.spring(
                //Step 4
                item.animation,
                {
                  toValue: 180,
                  useNativeDriver: false,
                },
              ).start(); //Step 5
            });
            this.updateStateData({disconnectionList});
          }}>
          <Text
            type={'L'}
            style={{
              flex: 1,
              color: ColorTheme.WHITE,
              textAlign: 'center',
            }}>
            {account.accountid}
          </Text>
          <Text
            type={'L'}
            style={{
              flex: 1,
              color: ColorTheme.WHITE,
              textAlign: 'center',
            }}>
            {account.RRNo}
          </Text>
        </TouchableOpacity>
        {account.isVisible && (
          <Animated.View
            style={{
              marginVertical: 5,
              height: account.animation,
            }}
            onLayout={event => this.setMinHeight(event, applianceTypeIndex)}>
            <View style={{flex: 1, paddingHorizontal: 10}}>
              {/* <View
                                style={{
                                    flexDirection: 'row',
                                    height: 30,
                                }}
                            >
                                <Text type="L" style={{ flex: 1.5 }}>
                                    {Geti18Name('Disconnection ID')}
                                </Text>
                                <Text type="L" style={{ flex: 2 }}>
                                    : {account.disconnectionlistid}
                                </Text>
                            </View> */}
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('MR Code')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.MeterReaderCode}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('MR Day')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.MeterReaderDay}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('Amount')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.AmountDue}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('Age')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.age}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('Tariff')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.tariff}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('MR Spotfolio')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.MeterReaderSpotfolio}
                </Text>
              </View>
            </View>
          </Animated.View>
        )}
      </View>
    );
  }

  private setMinHeight(event: any, applianceTypeIndex: number) {
    let disconnectionList: any = this.state.data.disconnectionList;
    disconnectionList[applianceTypeIndex].height =
      event.nativeEvent.layout.height;
    this.updateStateData({disconnectionList});
  }

  private getPendingDisconnectionLisByMRCode(clearData = true) {
    const {officetype, Entityid, mrcode} = this.props.route.params.selection;
    const pageNo = this.state.data.pageNo as number;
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
      entity_id: Entityid,
      pageNo: clearData ? 0 : (this.state.data.pageNo as number),
      mrcode,
      tariff: tariff.join(','),
    };
    return this.disconnectionService
      .getPendingDisconnectionListByMRCode(request)
      .then((response: any) => {
        // console.log('getPendingDisconnectionListByMRCode', response);
        if (!response.error) {
          let {disconnectionList} = this.state.data;

          const disconnectionListResponse = response.DisconnectionList.map(
            (item: any) => {
              item.animation = new Animated.Value(0);
              return item;
            },
          );
          if (clearData) {
            disconnectionList = disconnectionListResponse;
          } else {
            disconnectionList?.push(...disconnectionListResponse);
          }
          this.updateStateData({
            disconnectionList,
            pageNo: response.pageNo,
            loadingMore: false,
          });
        } else {
          this.updateStateData({
            loadingMore: false,
            pageNo: response.pageNo,
            disconnectionList: [],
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

  handleLoadMore = () => {
    const {pageNo, loadingMore} = this.state.data;
    if (!pageNo || pageNo == -1 || loadingMore) {
      return;
    }
    this.updateStateData({loadingMore: true});
    this.getPendingDisconnectionLisByMRCode(false);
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

  private getTariffCategories() {
    if (this.state.data.tariffPlans?.length) {
      return Promise.resolve();
    } else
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
