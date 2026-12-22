import React from 'react';
import {
  Animated,
  FlatList,
  Linking,
  Platform,
  SafeAreaView,
} from 'react-native';

import UserContext from '../../../../../../../context/UserContext';
import {Styles} from './InstallationListByEntityIdScreenStyle';

import {GetEmployeeStackOptions} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {BaseScreenComponent} from '../../../../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../../../../core/models/BaseScreenModel';
import {InstallationService} from '../../../../../../../business/api/InstallationService';
import {
  Icon,
  Text,
  TextInput,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../../../core/theme/Themed';
import {BaseStyle} from '../../../../../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../../../../../core/theme/Colors';
import {Modal} from '../../../../../../../core/components/modal/ModalComponent';
import {Geti18Name} from '../../../../../../../i18n/i18n';
import {ObjectArraySort} from '../../../../../../../core/utility/Utilities';

interface DisconnectionAccount {
  id: number;
  accountid: string;
  active: boolean;
  address: string;
  analytics_flag: string;
  contractdemandkva: string;
  createdby: string;
  createddate: string;
  entity_id: string;
  entity_name: string;
  isactive: string;
  latitude: string;
  latitude1: any;
  longitude: any;
  longitude1: any;
  name: any;
  non_rapdrp_code: any;
  office_address: any;
  parent_id: any;
  pgrs_code: any;
  phoneno: any;
  rapdrp_code: any;
  ref_entitytype_id: any;
  rrnumber: any;
  sanctionedloadhp: any;
  sanctionedloadkw: any;
  sectioncode: any;
  tariff: string;
  type: boolean;
  isVisible: boolean;
  animation: any;
  height: any;
}
interface screenDataModel extends ScreenDataModel {
  disconnectionList?: Array<DisconnectionAccount>;
  sortOrder?: 'asc' | 'desc';
  sortBy?: string;
  searchAccountIdKeyword?: string;
  offset?: any;
  installationsDetailsModalShown?: boolean;
  modalDetailAccount?: DisconnectionAccount;
}
export class InstallationListByEntityIdScreen extends BaseScreenComponent<screenDataModel> {
  private installationService: InstallationService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  flatListRef: any;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, (route.params as any).name),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {
      sortOrder: 'asc',
      installationsDetailsModalShown: false,
    });
    this.installationService = new InstallationService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getInstallationList();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        {this.renderSearch()}
        {this.renderHeader()}
        {this.renderInstallationList()}
      </SafeAreaView>
    );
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
        <TouchableOpacity
          style={Styles.connectionDataHeader}
          // onPress={() => {
          //     this.sortList(
          //         'entity_name',
          //         sortOrder as 'asc' | 'desc'
          //     );
          // }}
        >
          <Text type="L" style={{color: ColorTheme.WHITE}}>
            {Geti18Name('Account ID')}
          </Text>
          {/* {sortBy == 'entity_name' && this.renderSortIcon()} */}
        </TouchableOpacity>

        <View style={Styles.connectionDataHeader}>
          <Text type="L" style={{color: ColorTheme.WHITE}}>
            {Geti18Name('RR Number')}
          </Text>
        </View>
      </View>
    );
  }

  private renderInstallationList() {
    return (
      <View
        style={{
          width: '100%',
          flex: 1,
          marginVertical: 1,
        }}>
        {this.renderInstallationAccountDetailsModal()}
        <FlatList
          ref={ref => {
            this.flatListRef = ref;
          }}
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
              {this.renderList(item, index)}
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
        />
      </View>
    );
  }

  private renderList(
    account: DisconnectionAccount,
    accountIndex: number,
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
            let selectedIndex = 0;
            let selectedItem;
            // disconnectionList?.forEach((item, index) => {
            //     if (accountIndex == index) {
            //         item.isVisible = !item.isVisible;
            //     } else {
            //         item.isVisible = false;
            //     }
            //     if (item.isVisible) {
            //         selectedIndex = index;
            //         selectedItem = item;
            //     }

            //     Animated.spring(
            //         //Step 4
            //         item.animation,
            //         {
            //             toValue: 100,
            //             useNativeDriver: false,
            //         }
            //     ).start(); //Step 5
            // });
            this.updateStateData({
              modalDetailAccount: account,
              installationsDetailsModalShown: true,
            });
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
            {account.rrnumber}
          </Text>
        </TouchableOpacity>
        {account.isVisible && (
          <Animated.View
            style={{
              marginVertical: 5,
              // height: account.animation,
              // minHeight: account.animation,
              // minHeight: 100,
              marginBottom: 20,
            }}
            onLayout={event => this.setMinHeight(event, accountIndex)}>
            <View style={{flex: 1, paddingHorizontal: 10}}>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('RR Number')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.rrnumber}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  minHeight: 30,
                }}>
                <Text type="L" style={{flex: 1.5}}>
                  {Geti18Name('Address')}
                </Text>
                <Text type="L" style={{flex: 2}}>
                  : {account.address}
                </Text>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  height: 30,
                }}>
                <View style={{flex: 1.5}}>
                  <Text type="L" style={{flex: 1.5, marginTop: 5}}>
                    {Geti18Name('Location')}
                  </Text>
                </View>
                <View style={{flex: 2}}>
                  <TouchableOpacityButton
                    textStyle={{
                      color: ColorTheme.BLUE,
                      fontSize: 14,
                      textAlign: 'center',
                    }}
                    style={{
                      backgroundColor: 'transparent',
                      height: 30,
                      maxWidth: 120,
                      borderWidth: 1,
                      borderColor: ColorTheme.RED,
                      paddingTop: 10,
                      justifyContent: 'center',
                    }}
                    disabled={this.state.inProgress}
                    text={Geti18Name('Open in map')}
                    onPress={() =>
                      this.openInMap(account)
                    }></TouchableOpacityButton>
                </View>
              </View>
            </View>
          </Animated.View>
        )}
      </View>
    );
  }

  private renderInstallationAccountDetailsModal(): React.ReactNode {
    const {modalDetailAccount} = this.state.data;
    return (
      <Modal
        visible={this.state.data.installationsDetailsModalShown}
        callback={() => {
          this.updateStateData({
            installationsDetailsModalShown: false,
          });
        }}>
        <Text type="H" style={Styles.installationHeader}>
          {(this.props.route.params as any).name}
        </Text>
        <View
          style={{
            flex: 1,
            paddingHorizontal: 10,
            paddingVertical: 10,
          }}>
          <View
            style={{
              flexDirection: 'row',
              height: 30,
            }}>
            <Text type="L" style={{flex: 1.5}}>
              {Geti18Name('Account ID')}
            </Text>
            <Text type="L" style={{flex: 2}}>
              : {modalDetailAccount?.accountid}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              height: 30,
            }}>
            <Text type="L" style={{flex: 1.5}}>
              {Geti18Name('RR Number')}
            </Text>
            <Text type="L" style={{flex: 2}}>
              : {modalDetailAccount?.rrnumber}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              minHeight: 30,
            }}>
            <Text type="L" style={{flex: 1.5}}>
              {Geti18Name('Address')}
            </Text>
            <Text type="L" style={{flex: 2}}>
              : {modalDetailAccount?.address}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              height: 30,
              marginTop: 10,
            }}>
            <View style={{flex: 1.5}}>
              <Text type="L" style={{flex: 1.5}}>
                {Geti18Name('Location')}
              </Text>
            </View>

            <View style={{flex: 2}}>
              {/* <Text type="L">: </Text> */}
              <TouchableOpacity
                // textStyle={{
                //     color: ColorTheme.BLUE,
                //     fontSize: 14,
                // }}
                style={{
                  backgroundColor: 'transparent',
                  height: 30,
                  minWidth: 120,
                  borderWidth: 1,
                  borderColor: ColorTheme.BLUE,
                  borderRadius: 4,
                  alignItems: 'center',
                  justifyContent: 'center',
                  // marginLeft: 10,
                }}
                disabled={this.state.inProgress}
                // text={Geti18Name('Open in map')}
                onPress={() => this.openInMap(modalDetailAccount)}>
                <Text type="L" style={{color: ColorTheme.BLUE}}>
                  {Geti18Name('Open in map')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View
          style={{
            width: '100%',
            alignItems: 'center',
            paddingBottom: 10,
          }}>
          {/* <TouchableOpacityButton
                        text={'Close'}
                        style={{ width: 280 }}
                        onPress={() => {
                            this.updateStateData({
                                installationsDetailsModalShown: false,
                            });
                        }}
                    ></TouchableOpacityButton> */}
          <TouchableOpacity
            style={{
              width: 280,
              height: 40,
              backgroundColor: ColorTheme.BLUE,
              borderRadius: 6,
              justifyContent: 'center',
              alignItems: 'center',
            }}
            onPress={() => {
              this.updateStateData({
                installationsDetailsModalShown: false,
              });
            }}>
            <Text type="L" style={{color: ColorTheme.WHITE}}>
              {Geti18Name('Close')}
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    );
  }

  private setMinHeight(event: any, applianceTypeIndex: number) {
    let disconnectionList: any = this.state.data.disconnectionList;
    disconnectionList[applianceTypeIndex].height =
      event.nativeEvent.layout.height;
    this.updateStateData({disconnectionList});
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
        // console.log('getInstallationsDataForEmployee', response);
        if (!response.error) {
          let disconnectionList = [];
          if (response.HTInstallations?.length) {
            disconnectionList = response.HTInstallations.map((item: any) => {
              item.animation = new Animated.Value(0);
              return item;
            });
          }
          if (response.FortyHPInstallations?.length) {
            disconnectionList = response.FortyHPInstallations.map(
              (item: any) => {
                item.animation = new Animated.Value(0);
                return item;
              },
            );
          }
          this.updateStateData({
            disconnectionList,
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

  private openInMap(item: any) {
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q=',
    });
    const latLng = `${item.latitude},${item.longitude}`;
    const label = item.address || 'Location';
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    Linking.openURL(url as any);
  }
}
