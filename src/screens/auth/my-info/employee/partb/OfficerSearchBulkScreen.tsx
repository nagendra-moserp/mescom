import React from 'react';
import {Alert, FlatList, RefreshControl, SafeAreaView} from 'react-native';
import UserContext, {
  hasActivityPermission,
} from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../core/components/base-screen/BaseScreenComponent';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  BulkUpdateSummary,
  PartBComplaintItem,
} from '../../../../../core/models/PartBModels';
import {
  CheckBox,
  Picker,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../../../core/theme/LabelTextInput';
import {
  GetStatusColor,
  openGoogleMapsRoute,
} from '../../../../../core/utility/Utilities';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  searchQuery?: string;
  results?: PartBComplaintItem[];
  selectedIds?: string[];
  targetStatus?: string;
  remarks?: string;
  lastSummary?: BulkUpdateSummary;
  bulkExpanded?: boolean;
}

export class OfficerSearchBulkScreen extends BaseScreenComponent<screenDataModel> {
  private partBService: PartBService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.SearchBulk'),
    ),
  });

  constructor(props: any) {
    super(props, {
      searchQuery: '',
      results: [],
      selectedIds: [],
      targetStatus: 'CLOSED',
      remarks: '',
      bulkExpanded: false,
    });
    this.isEmployee = true;
    this.partBService = new PartBService();
  }

  protected loadData(): Promise<any> {
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};
    return this.partBService
      .getOfficerComplaints({
        staff_mobileno: mobile,
        entity_id: emp.Entityid || u?.entity_id || 0,
        status: 'OPEN',
      })
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.complaints)) {
          this.updateStateData({results: res.complaints, selectedIds: []});
        } else if (res?.message) {
          Alert.alert(Geti18Name('Note'), res.message);
        }
      })
      .catch(() => {
        Alert.alert(
          Geti18Name('Note'),
          'Unable to load complaints. Check your server connection.',
        );
      });
  }

  private runSearch = () => {
    const q = (this.state.data.searchQuery || '').trim();
    if (!q) {
      this.setState({inProgress: true});
      this.loadData().then(() => this.setState({inProgress: false}));
      return;
    }
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    this.setState({inProgress: true});
    this.partBService
      .searchComplaints(mobile, q)
      .then((res: any) => {
        this.setState({inProgress: false});
        if (res && !res.error && Array.isArray(res.results)) {
          this.updateStateData({results: res.results, selectedIds: []});
        } else {
          Alert.alert(
            Geti18Name('Note'),
            res?.message || 'Unable to search complaints.',
          );
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert(
          Geti18Name('Note'),
          'Network error while searching complaints.',
        );
      });
  };

  private toggleSelectAll = () => {
    const {results = [], selectedIds = []} = this.state.data;
    if (selectedIds.length === results.length && results.length > 0) {
      this.updateStateData({selectedIds: []});
    } else {
      this.updateStateData({
        selectedIds: results
          .map(item => item.ccccomplaintid)
          .filter(Boolean),
      });
    }
  };

  private toggleSelection(id: string) {
    const cur = this.state.data.selectedIds || [];
    const next = cur.includes(id)
      ? cur.filter(x => x !== id)
      : [...cur, id];
    this.updateStateData({selectedIds: next});
  }

  private executeBulk = () => {
    const {
      selectedIds = [],
      targetStatus = 'CLOSED',
      remarks = '',
    } = this.state.data;
    if (!selectedIds.length) {
      Alert.alert(Geti18Name('Note'), 'Select at least one complaint.');
      return;
    }
    if (!remarks.trim()) {
      Alert.alert(
        Geti18Name('Note'),
        'Remark is mandatory for bulk close / status update.',
      );
      return;
    }
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    this.setState({inProgress: true});
    this.partBService
      .bulkUpdateComplaints({
        staff_mobileno: mobile,
        target_status: targetStatus,
        remarks: remarks.trim(),
        complaint_ids: selectedIds,
      })
      .then((res: any) => {
        this.setState({inProgress: false});
        if (!res) {
          Alert.alert(
            Geti18Name('Note'),
            'Unable to reach server. Please try again.',
          );
          return;
        }
        if (!res.error) {
          this.updateStateData({
            lastSummary: res,
            selectedIds: [],
            remarks: '',
          });
          Alert.alert(
            'Bulk Update Summary',
            `Updated: ${res.updated}\nSkipped: ${res.skipped}\nFailed: ${res.failed}`,
          );
          this.runSearch();
        } else {
          Alert.alert(Geti18Name('Note'), res.message || 'Bulk update failed');
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert(
          Geti18Name('Note'),
          'Network error during bulk update.',
        );
      });
  };

  protected renderScreen(): React.ReactNode {
    const {
      results = [],
      selectedIds = [],
      targetStatus = 'CLOSED',
      remarks = '',
      lastSummary,
      bulkExpanded = false,
      searchQuery = '',
    } = this.state.data;
    const isBulkOpen = bulkExpanded || selectedIds.length > 0;
    const canBulkUpdate = hasActivityPermission(
      this.context.user,
      'BULK_UPDATE',
    );
    const nonUpdatedItems = (lastSummary?.results || []).filter(
      r => r.outcome !== 'UPDATED',
    );

    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
        <View style={{paddingHorizontal: 10, paddingTop: 6, paddingBottom: 6}}>
          <LabelTextInputRef
            label="Search Complaint / Phone / Name"
            value={searchQuery}
            onChangeText={val => this.updateStateData({searchQuery: val})}
            onSubmitEditing={this.runSearch}
          />
          <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 4}}>
            <TouchableOpacityButton
              style={{
                flex: 1,
                backgroundColor: ColorTheme.AUTH_BLUE,
                height: 36,
                marginVertical: 2,
              }}
              inProgress={this.state.inProgress}
              disabled={this.state.inProgress}
              textStyle={{fontSize: 13}}
              text={Geti18Name('Search')}
              onPress={this.runSearch}
            />
            {!!searchQuery && (
              <TouchableOpacity
                onPress={() => {
                  this.updateStateData({searchQuery: ''});
                  this.setState({inProgress: true});
                  this.loadData().then(() => this.setState({inProgress: false}));
                }}
                style={{
                  marginLeft: 8,
                  paddingHorizontal: 10,
                  height: 36,
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: ColorTheme.GRAY_DARK,
                  borderRadius: 6,
                }}>
                <Text
                  style={{
                    color: ColorTheme.GRAY_DARK,
                    fontSize: 12,
                    fontWeight: 'bold',
                  }}>
                  Clear
                </Text>
              </TouchableOpacity>
            )}
            {canBulkUpdate && results.length > 0 && (
              <TouchableOpacity
                onPress={this.toggleSelectAll}
                style={{
                  marginLeft: 8,
                  paddingHorizontal: 10,
                  height: 36,
                  justifyContent: 'center',
                  borderWidth: 1,
                  borderColor: ColorTheme.AUTH_BLUE,
                  borderRadius: 6,
                }}>
                <Text
                  style={{
                    color: ColorTheme.AUTH_BLUE,
                    fontSize: 12,
                    fontWeight: 'bold',
                  }}>
                  {selectedIds.length === results.length
                    ? Geti18Name('PartB.ClearAll')
                    : Geti18Name('PartB.SelectAll')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <FlatList
          data={results}
          keyExtractor={(item, i) => item.ccccomplaintid || String(i)}
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              onRefresh={this.runSearch}
            />
          }
          ListEmptyComponent={
            <ShadowView style={{padding: 20, alignItems: 'center'}}>
              <Text style={{color: ColorTheme.GRAY_DARK}}>
                {Geti18Name('PartB.NoMatchingSearch')}
              </Text>
            </ShadowView>
          }
          contentContainerStyle={{paddingHorizontal: 10, paddingBottom: 16}}
          renderItem={({item}) => {
            const checked = selectedIds.includes(item.ccccomplaintid);
            return (
              <ShadowView style={{padding: 10, marginBottom: 8}}>
                <TouchableOpacity
                  onPress={() =>
                    canBulkUpdate
                      ? this.toggleSelection(item.ccccomplaintid)
                      : this.props.navigation.navigate(
                          'ComplaintLifecycleDetailScreen',
                          {ccccomplaintid: item.ccccomplaintid},
                        )
                  }
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      flex: 1,
                    }}>
                    {canBulkUpdate && (
                      <CheckBox
                        selected={checked}
                        onPress={() =>
                          this.toggleSelection(item.ccccomplaintid)
                        }
                      />
                    )}
                    <View style={{marginLeft: canBulkUpdate ? 8 : 0, flex: 1}}>
                      <Text type="B" style={{color: ColorTheme.BLACK}}>
                        {item.ccccomplaintid}
                      </Text>
                      <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                        Reg: {item.createdate || '-'} · {item.category}
                      </Text>
                      {(!!item.user_name || !!item.mobile_no) && (
                        <Text
                          style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                          {item.user_name || 'Consumer'}
                          {item.mobile_no ? ` (${item.mobile_no})` : ''}
                        </Text>
                      )}
                      {!!item.sakala_gsc_no && (
                        <Text
                          style={{fontSize: 11, color: ColorTheme.AUTH_BLUE}}>
                          SAKALA: {item.sakala_gsc_no}
                        </Text>
                      )}
                    </View>
                  </View>
                  <Text
                    style={{
                      color: GetStatusColor(item.current_state),
                      fontWeight: 'bold',
                      fontSize: 12,
                    }}>
                    {item.current_state}
                  </Text>
                </TouchableOpacity>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'flex-end',
                    marginTop: 6,
                  }}>
                  {!!item.latitude && !!item.longitude && (
                    <TouchableOpacity
                      onPress={() =>
                        openGoogleMapsRoute(
                          item.latitude as any,
                          item.longitude as any,
                        )
                      }
                      style={{marginRight: 14}}>
                      <Text
                        style={{
                          color: ColorTheme.GREEN,
                          fontSize: 12,
                          fontWeight: 'bold',
                        }}>
                        Google Maps
                      </Text>
                    </TouchableOpacity>
                  )}
                  <TouchableOpacity
                    onPress={() =>
                      this.props.navigation.navigate(
                        'ComplaintLifecycleDetailScreen',
                        {ccccomplaintid: item.ccccomplaintid},
                      )
                    }>
                    <Text
                      style={{
                        color: ColorTheme.AUTH_BLUE,
                        fontSize: 12,
                        fontWeight: 'bold',
                      }}>
                      Open Details ›
                    </Text>
                  </TouchableOpacity>
                </View>
              </ShadowView>
            );
          }}
        />

        {canBulkUpdate && (
          <ShadowView style={{padding: 10, marginHorizontal: 10, marginBottom: 10}}>
            <TouchableOpacity
              onPress={() => this.updateStateData({bulkExpanded: !isBulkOpen})}
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <Text type="B" style={{color: ColorTheme.AUTH_BLUE}}>
                Bulk Action ({selectedIds.length} Selected)
              </Text>
              <Text
                style={{
                  color: ColorTheme.AUTH_BLUE,
                  fontSize: 12,
                  fontWeight: 'bold',
                }}>
                {isBulkOpen ? 'Hide ▾' : 'Expand ▸'}
              </Text>
            </TouchableOpacity>
            {isBulkOpen && (
              <View style={{marginTop: 6}}>
                <Picker
                  labelText="Target Status"
                  addEmptyOption={false}
                  selectedValue={targetStatus}
                  options={[
                    {label: 'IN_PROGRESS', val: 'IN_PROGRESS'},
                    {label: 'RESOLVED', val: 'RESOLVED'},
                    {label: 'VERIFIED', val: 'VERIFIED'},
                    {label: 'CLOSED', val: 'CLOSED'},
                  ]}
                  labelKey="label"
                  valueKey="val"
                  onValueChange={(val: any) =>
                    this.updateStateData({targetStatus: String(val)})
                  }
                />
                <LabelTextInputRef
                  label="Mandatory Remark"
                  value={remarks}
                  onChangeText={val => this.updateStateData({remarks: val})}
                />
                <TouchableOpacityButton
                  disabled={this.state.inProgress || selectedIds.length === 0}
                  inProgress={this.state.inProgress}
                  style={{
                    backgroundColor:
                      selectedIds.length === 0
                        ? ColorTheme.GRAY_DARK
                        : ColorTheme.AUTH_BLUE,
                    width: '100%',
                    height: 38,
                    marginVertical: 6,
                  }}
                  textStyle={{fontSize: 14}}
                  text={`${Geti18Name('PartB.ExecuteBulkAction')} (${selectedIds.length})`}
                  onPress={this.executeBulk}
                />
                {lastSummary && (
                  <View style={{marginTop: 4}}>
                    <Text style={{fontSize: 12, color: ColorTheme.BLACK}}>
                      Last Batch — Updated: {lastSummary.updated} | Skipped:{' '}
                      {lastSummary.skipped} | Failed: {lastSummary.failed}
                    </Text>
                    {nonUpdatedItems.slice(0, 5).map((r, idx) => (
                      <Text
                        key={idx}
                        style={{fontSize: 11, color: ColorTheme.RED}}>
                        • {r.ccccomplaintid}: {r.outcome} — {r.reason}
                      </Text>
                    ))}
                  </View>
                )}
              </View>
            )}
          </ShadowView>
        )}
      </SafeAreaView>
    );
  }
}
