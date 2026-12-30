import React from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import UserContext, {
  hasActivityPermission,
} from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ComplaintService} from '../../../../../business/api/ComplaintService';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  PartBComplaintItem,
  PowermanWorkloadItem,
} from '../../../../../core/models/PartBModels';
import {
  Picker,
  RadioButton,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../../../core/theme/LabelTextInput';
import {Modal} from '../../../../../core/components/modal/ModalComponent';
import {
  formatAgeMinutes,
  GetStatusColor,
  openGoogleMapsRoute,
} from '../../../../../core/utility/Utilities';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  complaints?: PartBComplaintItem[];
  powermen?: PowermanWorkloadItem[];
  categories?: any[];
  subCategories?: any[];
  selectedCategory?: string;
  selectedSubCategory?: string;
  selectedStatus?: string;
  sortOrder?: 'ASC' | 'DESC';
  errorMessage?: string;
  allocateModalVisible?: boolean;
  selectedComplaint?: PartBComplaintItem;
  selectedPowermanId?: number;
  isReallocate?: boolean;
  remarks?: string;
}

const STATUS_FILTERS = [
  {label: 'Open Queue', val: 'OPEN'},
  {label: 'All Statuses', val: 'ALL'},
  {label: 'REGISTERED', val: 'REGISTERED'},
  {label: 'ALLOCATED', val: 'ALLOCATED'},
  {label: 'ACCEPTED', val: 'ACCEPTED'},
  {label: 'IN_PROGRESS', val: 'IN_PROGRESS'},
  {label: 'ESCALATED', val: 'ESCALATED'},
  {label: 'RESOLVED', val: 'RESOLVED'},
  {label: 'VERIFIED', val: 'VERIFIED'},
  {label: 'CLOSED', val: 'CLOSED'},
];

export class OfficerQueueAllocateScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private partBService: PartBService;
  private complaintService: ComplaintService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.SectionQueue'),
    ),
  });

  constructor(props: any) {
    super(props, {
      complaints: [],
      powermen: [],
      categories: [{complaintcat_id: '0', complaintcat_desc: 'All Categories'}],
      subCategories: [
        {complaintsubcat_id: '0', complaintsubcat_name: 'All Sub-categories'},
      ],
      selectedCategory: '0',
      selectedSubCategory: '0',
      selectedStatus: 'OPEN',
      sortOrder: 'ASC',
      errorMessage: '',
      allocateModalVisible: false,
      isReallocate: false,
      remarks: '',
    });
    this.partBService = new PartBService();
    this.complaintService = new ComplaintService();
  }

  protected loadDataOnMount(): Promise<any> {
    return Promise.all([
      this.complaintService
        .getComplaintCategories()
        .then((res: any) => {
          if (res && res.compcategory) {
            this.updateStateData({
              categories: [
                {complaintcat_id: '0', complaintcat_desc: 'All Categories'},
                ...res.compcategory,
              ],
            });
          }
        })
        .catch(() => {}),
      this.fetchQueue(),
      this.fetchWorkload(),
    ]);
  }

  private loadSubCategories = (categoryId: string) => {
    const defaultSub = [
      {complaintsubcat_id: '0', complaintsubcat_name: 'All Sub-categories'},
    ];
    if (!categoryId || categoryId === '0') {
      this.updateStateData({
        selectedCategory: '0',
        selectedSubCategory: '0',
        subCategories: defaultSub,
      });
      this.fetchQueue('0', '0', this.state.data.selectedStatus, this.state.data.sortOrder);
      return;
    }
    this.updateStateData({
      selectedCategory: categoryId,
      selectedSubCategory: '0',
      subCategories: defaultSub,
    });
    this.complaintService
      .getComplaintSubCategories(Number(categoryId))
      .then((res: any) => {
        if (res && Array.isArray(res.compsubcategory)) {
          this.updateStateData({
            subCategories: [...defaultSub, ...res.compsubcategory],
          });
        }
      })
      .catch(() => {});
    this.fetchQueue(categoryId, '0', this.state.data.selectedStatus, this.state.data.sortOrder);
  };

  private fetchQueue = (
    categoryId = this.state.data.selectedCategory,
    subCategoryId = this.state.data.selectedSubCategory,
    status = this.state.data.selectedStatus,
    sortOrder = this.state.data.sortOrder,
  ) => {
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};
    const entityId = emp.Entityid || u?.entity_id || 0;
    const officeType = emp.officetype || u?.OfficeType || 0;
    const resolvedStatus =
      status === 'ALL' ? '' : status !== undefined ? status : 'OPEN';
    return this.partBService
      .getOfficerComplaints({
        staff_mobileno: mobile,
        entity_id: entityId,
        office_type: officeType,
        category_id: categoryId && categoryId !== '0' ? categoryId : undefined,
        subcategory_id:
          subCategoryId && subCategoryId !== '0' ? subCategoryId : undefined,
        status: resolvedStatus,
        sort_order: sortOrder,
      })
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.complaints)) {
          this.updateStateData({complaints: res.complaints, errorMessage: ''});
        } else {
          this.updateStateData({
            errorMessage: res?.message || 'Unable to load section complaints.',
          });
        }
      })
      .catch(() => {
        this.updateStateData({
          errorMessage: 'Network error connecting to MESCOM server.',
        });
      });
  };

  private fetchWorkload = () => {
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const entityId = u?.employeeData?.Entityid || u?.entity_id || 0;
    return this.partBService
      .getPowermanWorkload(entityId, mobile)
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.powermen)) {
          const patch: Partial<screenDataModel> = {powermen: res.powermen};
          if (!this.state.data.selectedPowermanId && res.powermen.length > 0) {
            patch.selectedPowermanId = res.powermen[0].staff_id;
          }
          this.updateStateData(patch);
        }
      })
      .catch(() => {});
  };

  private confirmAllocation = () => {
    const {selectedComplaint, selectedPowermanId, isReallocate, remarks} =
      this.state.data;
    if (!selectedComplaint || !selectedPowermanId) {
      Alert.alert(Geti18Name('Note'), 'Select a Powerman first.');
      return;
    }
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};
    this.setState({inProgress: true});
    this.partBService
      .allocateComplaint({
        ccccomplaintid: selectedComplaint.ccccomplaintid,
        powerman_staff_id: selectedPowermanId,
        allocated_by_mobileno: mobile,
        allocated_by_staff_id: emp.StaffId || u?.EmployeeId || 0,
        allocated_by_name: emp.EmployeeName || u?.EmployeeName || mobile,
        is_reallocate: isReallocate,
        remarks,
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
        Alert.alert(
          Geti18Name('Note'),
          res.message ||
            (res.error ? 'Allocation failed.' : 'Allocation updated.'),
        );
        if (!res.error) {
          this.updateStateData({
            allocateModalVisible: false,
            remarks: '',
            selectedComplaint: undefined,
          });
          this.fetchQueue();
          this.fetchWorkload();
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert(
          Geti18Name('Note'),
          'Network error while allocating complaint.',
        );
      });
  };

  protected renderScreen(): React.ReactNode {
    const {
      complaints = [],
      powermen = [],
      categories = [],
      subCategories = [],
      selectedCategory = '0',
      selectedSubCategory = '0',
      selectedStatus = 'OPEN',
      sortOrder = 'ASC',
      errorMessage = '',
      allocateModalVisible = false,
      selectedComplaint,
      selectedPowermanId,
    } = this.state.data;

    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
        <View style={{paddingHorizontal: 10, paddingTop: 6}}>
          <Picker
            labelText="Filter by Category"
            lightColor={ColorTheme.WHITE}
            darkColor={ColorTheme.WHITE}
            addEmptyOption={false}
            selectedValue={selectedCategory}
            options={categories}
            labelKey="complaintcat_desc"
            valueKey="complaintcat_id"
            onValueChange={(val: any) => {
              this.loadSubCategories(String(val));
            }}
          />
          <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
            <View style={{flex: 1, marginRight: 4}}>
              <Picker
                labelText={Geti18Name('Subcategory')}
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                addEmptyOption={false}
                selectedValue={selectedSubCategory}
                options={subCategories}
                labelKey="complaintsubcat_name"
                valueKey="complaintsubcat_id"
                onValueChange={(val: any) => {
                  const subId = String(val);
                  this.updateStateData({selectedSubCategory: subId});
                  this.fetchQueue(selectedCategory, subId, selectedStatus, sortOrder);
                }}
              />
            </View>
            <View style={{flex: 1, marginLeft: 4}}>
              <Picker
                labelText={Geti18Name('Status')}
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                addEmptyOption={false}
                selectedValue={selectedStatus}
                options={STATUS_FILTERS}
                labelKey="label"
                valueKey="val"
                onValueChange={(val: any) => {
                  const st = String(val);
                  this.updateStateData({selectedStatus: st});
                  this.fetchQueue(selectedCategory, selectedSubCategory, st, sortOrder);
                }}
              />
            </View>
          </View>
          {!!errorMessage && (
            <Text style={{color: ColorTheme.RED, fontSize: 12, marginBottom: 4}}>
              {errorMessage}
            </Text>
          )}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 6,
            }}>
            <Text style={{fontSize: 12, color: ColorTheme.GRAY_DARK}}>
              Showing {complaints.length} complaints
            </Text>
            <TouchableOpacity
              onPress={() => {
                const next = sortOrder === 'ASC' ? 'DESC' : 'ASC';
                this.updateStateData({sortOrder: next});
                this.fetchQueue(
                  selectedCategory,
                  selectedSubCategory,
                  selectedStatus,
                  next,
                );
              }}>
              <Text
                style={{
                  color: ColorTheme.AUTH_BLUE,
                  fontWeight: 'bold',
                  fontSize: 12,
                }}>
                Sort: {sortOrder === 'ASC' ? 'Oldest First ↑' : 'Newest First ↓'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={complaints}
          keyExtractor={(item, i) => item.ccccomplaintid || String(i)}
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              onRefresh={() => this.fetchQueue()}
            />
          }
          ListEmptyComponent={
            <ShadowView
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              style={{padding: 20, alignItems: 'center'}}>
              <Text style={{color: ColorTheme.GRAY_DARK}}>
                {Geti18Name('PartB.NoMatchingQueue')}
              </Text>
            </ShadowView>
          }
          contentContainerStyle={{padding: 10, paddingBottom: 40}}
          renderItem={({item}) => (
            <ShadowView
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              style={{padding: 12, marginBottom: 10}}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                }}>
                <Text type="B" style={{color: ColorTheme.BLACK}}>
                  {item.ccccomplaintid}
                </Text>
                <Text
                  style={{
                    color: GetStatusColor(item.current_state),
                    fontWeight: 'bold',
                    fontSize: 12,
                  }}>
                  {item.current_state} · {item.priority_level || 'MEDIUM'}
                </Text>
              </View>
              <Text style={{fontSize: 11, color: ColorTheme.AUTH_BLUE}}>
                SAMPARK: {item.sampark_ref || item.ccccomplaintid} · Channel:{' '}
                {item.channel || 'CONSUMER_APP'}
              </Text>
              <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                Reg: {item.createdate || '-'} · Age:{' '}
                {formatAgeMinutes(item.age_minutes)}
                {item.sla_due_time ? ` · SLA: ${item.sla_due_time}` : ''}
              </Text>
              <Text style={{color: ColorTheme.BLACK, marginTop: 4}}>
                {item.category} › {item.sub_category}
              </Text>
              {(!!item.user_name || !!item.mobile_no) && (
                <Text style={{fontSize: 12, color: ColorTheme.GRAY_DARK}}>
                  {item.user_name || 'Consumer'}
                  {item.mobile_no ? ` (${item.mobile_no})` : ''}
                </Text>
              )}
              <Text style={{fontSize: 12, color: ColorTheme.AUTH_BLUE}}>
                Assigned: {item.assigned_powerman_name || 'Unallocated'}
              </Text>
              {!!item.latitude && !!item.longitude && (
                <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                  GPS: {Number(item.latitude).toFixed(5)},{' '}
                  {Number(item.longitude).toFixed(5)} ({item.location_source || 'BULK'})
                </Text>
              )}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 8,
                }}>
                {hasActivityPermission(
                  this.context.user,
                  'ALLOCATE_COMPLAINT',
                ) && (
                  <TouchableOpacityButton
                    style={{
                      flex: 1,
                      backgroundColor: ColorTheme.AUTH_BLUE,
                      minHeight: 36,
                      paddingHorizontal: 4,
                      marginRight: 4,
                    }}
                    textStyle={{fontSize: 11}}
                    text={
                      item.assigned_powerman_name ? 'Reallocate' : 'Allocate'
                    }
                    onPress={() => {
                      this.fetchWorkload();
                      this.updateStateData({
                        allocateModalVisible: true,
                        selectedComplaint: item,
                        isReallocate: Boolean(item.assigned_powerman_name),
                        selectedPowermanId: powermen[0]?.staff_id,
                        remarks: '',
                      });
                    }}
                  />
                )}
                {!!item.latitude && !!item.longitude && (
                  <TouchableOpacityButton
                    style={{
                      flex: 1,
                      backgroundColor: ColorTheme.GREEN,
                      minHeight: 36,
                      paddingHorizontal: 4,
                      marginRight: 4,
                    }}
                    textStyle={{fontSize: 11}}
                    text="Google Maps"
                    onPress={() =>
                      openGoogleMapsRoute(
                        item.latitude as any,
                        item.longitude as any,
                      )
                    }
                  />
                )}
                <TouchableOpacityButton
                  style={{
                    flex: 1,
                    backgroundColor: ColorTheme.BLACK_LIGHT,
                    minHeight: 36,
                    paddingHorizontal: 4,
                  }}
                  textStyle={{fontSize: 11}}
                  text="Lifecycle"
                  onPress={() =>
                    this.props.navigation.navigate(
                      'ComplaintLifecycleDetailScreen',
                      {ccccomplaintid: item.ccccomplaintid},
                    )
                  }
                />
              </View>
            </ShadowView>
          )}
        />

        <Modal
          visible={allocateModalVisible}
          callback={() =>
            this.updateStateData({
              allocateModalVisible: false,
              remarks: '',
              selectedComplaint: undefined,
            })
          }
          style={{
            width: '92%',
            padding: 14,
            backgroundColor: ColorTheme.WHITE,
          }}>
          <View style={{width: '100%'}}>
            <Text
              type="H"
              style={{color: ColorTheme.AUTH_BLUE, paddingRight: 32}}>
              {Geti18Name('PartB.AllocateToPowerman')}
            </Text>
            <Text
              style={{
                fontSize: 12,
                color: ColorTheme.GRAY_DARK,
                marginBottom: 8,
              }}>
              {selectedComplaint?.ccccomplaintid} · Carries GPS & SAMPARK Ref
            </Text>
            {powermen.length === 0 ? (
              <Text
                style={{
                  color: ColorTheme.GRAY_DARK,
                  fontSize: 12,
                  paddingVertical: 12,
                }}>
                No Powermen found for this section.
              </Text>
            ) : (
              <ScrollView style={{maxHeight: 220, marginBottom: 6}}>
                {powermen.map(pm => (
                  <TouchableOpacity
                    key={pm.staff_id}
                    onPress={() =>
                      this.updateStateData({selectedPowermanId: pm.staff_id})
                    }
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      paddingVertical: 10,
                      borderBottomWidth: 0.5,
                      borderBottomColor: ColorTheme.GRAY_LIGHT,
                    }}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        flex: 1,
                        paddingRight: 8,
                      }}>
                      <RadioButton
                        selected={selectedPowermanId === pm.staff_id}
                      />
                      <View style={{marginLeft: 10, flex: 1}}>
                        <Text
                          style={{
                            color: ColorTheme.BLACK,
                            fontWeight: 'bold',
                            fontSize: 13,
                          }}>
                          {pm.staff_name || `Staff #${pm.staff_id}`}
                        </Text>
                        {!!pm.staff_mobileno && (
                          <Text
                            style={{color: ColorTheme.GRAY_DARK, fontSize: 11}}>
                            {pm.staff_mobileno}
                          </Text>
                        )}
                      </View>
                    </View>
                    <Text
                      style={{color: ColorTheme.AUTH_BLUE, fontWeight: 'bold'}}>
                      {pm.open_tasks} Open
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}
            <LabelTextInputRef
              label="Allocation Remarks"
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              value={this.state.data.remarks}
              onChangeText={remarks => this.updateStateData({remarks})}
            />
            <TouchableOpacityButton
              disabled={this.state.inProgress || powermen.length === 0}
              inProgress={this.state.inProgress}
              style={{backgroundColor: ColorTheme.AUTH_BLUE, width: '100%'}}
              text="Confirm Allocation"
              onPress={this.confirmAllocation}
            />
          </View>
        </Modal>
      </SafeAreaView>
    );
  }
}
