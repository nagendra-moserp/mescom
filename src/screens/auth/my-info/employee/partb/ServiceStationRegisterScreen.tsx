import React from 'react';
import {Alert, SafeAreaView, ScrollView} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import UserContext from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ComplaintService} from '../../../../../business/api/ComplaintService';
import {AccountService} from '../../../../../business/api/AccountService';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  Picker,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../../../core/theme/LabelTextInput';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';
import {
  getCurrentPositionWithFallback,
  isInsideMescomArea,
  requestLocationPermission,
} from '../../../../../core/utility/Utilities';

interface screenDataModel extends ScreenDataModel {
  channel?: 'SERVICE_STATION_WALKIN' | 'SERVICE_STATION_PHONE';
  accountId?: string;
  consumerName?: string;
  mobileNumber?: string;
  rrNumber?: string;
  address?: string;
  categoryId?: number;
  subCategoryId?: number;
  priorityLevel?: 'HIGH' | 'MEDIUM' | 'LOW';
  description?: string;
  latitude?: number;
  longitude?: number;
  locationSource?: string;
  lastResult?: {complaint_id: string; sampark_ref: string; registered_by: string};
}

export class ServiceStationRegisterScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private complaintService: ComplaintService;
  private accountService: AccountService;
  private partBService: PartBService;
  private categoryItems: any[] = [];
  private subcategoryItems: any[] = [];
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.ServiceStationReg'),
    ),
  });

  constructor(props: any) {
    super(props, {
      channel: 'SERVICE_STATION_WALKIN',
      accountId: '',
      consumerName: '',
      mobileNumber: '',
      rrNumber: '',
      address: '',
      priorityLevel: 'MEDIUM',
      description: '',
      latitude: 12.9141,
      longitude: 74.856,
      locationSource: 'ADDRESS_ONLY',
    });
    this.complaintService = new ComplaintService();
    this.accountService = new AccountService();
    this.partBService = new PartBService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.complaintService
      .getComplaintCategories()
      .then((res: any) => {
        if (res && res.compcategory && res.compcategory.length) {
          this.categoryItems = res.compcategory;
          return this.loadSubCategories(this.categoryItems[0].complaintcat_id);
        }
      })
      .catch(() => {});
  }

  private loadSubCategories(catId: number) {
    if (!catId) {
      this.subcategoryItems = [];
      this.updateStateData({categoryId: undefined, subCategoryId: undefined});
      return Promise.resolve();
    }
    return this.complaintService
      .getComplaintSubCategories(catId)
      .then((res: any) => {
        if (res && res.compsubcategory && res.compsubcategory.length) {
          this.subcategoryItems = res.compsubcategory;
          this.updateStateData({
            categoryId: catId,
            subCategoryId: this.subcategoryItems[0].complaintsubcat_id,
          });
        } else {
          this.subcategoryItems = [];
          this.updateStateData({categoryId: catId, subCategoryId: undefined});
        }
      })
      .catch(() => {
        this.subcategoryItems = [];
        this.updateStateData({categoryId: catId, subCategoryId: undefined});
      });
  }

  private onUseCurrentGps = async () => {
    const granted = await requestLocationPermission();
    if (!granted) {
      Alert.alert(
        Geti18Name('Note'),
        'Location permission denied. Drag the pin or enter address manually.',
      );
      return;
    }
    this.setState({inProgress: true});
    try {
      const {latitude, longitude} = await getCurrentPositionWithFallback();
      this.setState({inProgress: false});
      if (!isInsideMescomArea(latitude, longitude)) {
        Alert.alert(
          Geti18Name('Note'),
          'Current GPS appears outside MESCOM area. Please verify the pin.',
        );
      }
      this.updateStateData({
        latitude: Number(latitude.toFixed(6)),
        longitude: Number(longitude.toFixed(6)),
        locationSource: 'DEVICE_GPS',
      });
    } catch (err: any) {
      this.setState({inProgress: false});
      Alert.alert(
        'GPS Unavailable',
        (err?.message || 'Unable to get device location.') +
          ' Make sure phone Location (GPS) is turned ON, or tap the map to place the pin.',
      );
    }
  };

  private fetchConsumerAndGps = () => {
    const acc = (this.state.data.accountId || '').trim();
    if (!acc) {
      Alert.alert(Geti18Name('Note'), 'Enter Consumer Account ID first.');
      return;
    }
    this.setState({inProgress: true});
    const acctype = acc.length === 10 ? 'RAPDRP' : 'NON-RAPDRP';
    Promise.all([
      this.accountService
        .getAccountDetails({accountid: acc, rrnumber: 'NA', acctype})
        .catch(() => null),
      this.partBService.getConsumerGPS(acc).catch(() => null),
    ]).then(([accRes, gpsRes]: any[]) => {
      this.setState({inProgress: false});
      const details = accRes?.AccountDetails?.[0] || accRes?.accountDetails?.[0];
      const gps = gpsRes?.gps;
      if (!details && !gps?.latitude) {
        Alert.alert(
          Geti18Name('Note'),
          'No stored consumer details or bulk GPS found for this Account ID. Please enter details manually.',
        );
        return;
      }
      this.updateStateData({
        consumerName: details?.name || this.state.data.consumerName,
        rrNumber: details?.rrnumber || gps?.rrnumber || this.state.data.rrNumber,
        address: details?.premiseinfo || this.state.data.address,
        latitude: gps?.latitude ? Number(gps.latitude) : this.state.data.latitude,
        longitude: gps?.longitude
          ? Number(gps.longitude)
          : this.state.data.longitude,
        locationSource: gps?.latitude ? gps.source || 'BULK_MASTER_DATA' : 'ADDRESS_ONLY',
      });
    });
  };

  private onSubmit = () => {
    const {
      channel = 'SERVICE_STATION_WALKIN',
      accountId = '',
      mobileNumber = '',
      consumerName = '',
      rrNumber = '',
      categoryId,
      subCategoryId,
      priorityLevel = 'MEDIUM',
      description = '',
      latitude = 12.9141,
      longitude = 74.856,
      locationSource = 'ADDRESS_ONLY',
      address = '',
    } = this.state.data;

    if (!accountId.trim() || !mobileNumber.trim() || !description.trim()) {
      Alert.alert(
        Geti18Name('Note'),
        'Account ID, Consumer Mobile Number, and Description are required.',
      );
      return;
    }
    if (mobileNumber.trim().length !== 10) {
      Alert.alert(
        Geti18Name('Note'),
        'Enter a valid 10-digit consumer mobile number.',
      );
      return;
    }
    if (!categoryId || !subCategoryId) {
      Alert.alert(
        Geti18Name('Note'),
        'Select both Category and Sub-category.',
      );
      return;
    }

    const u: any = this.context.user || {};
    const staffMobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};

    this.setState({inProgress: true});
    this.partBService
      .registerByServiceStation({
        staff_mobileno: staffMobile,
        channel,
        accountid: accountId.trim(),
        mobilenumber: mobileNumber.trim(),
        consumername: consumerName,
        rrnumber: rrNumber,
        category: String(categoryId || ''),
        subcategory: String(subCategoryId || ''),
        remarks: description.trim(),
        priority_level: priorityLevel,
        latitude: String(latitude),
        longitude: String(longitude),
        location_source: locationSource,
        manual_address: address,
        subdivision_code: emp.PGRSCode || u?.PGRSCode || '',
        section_code: emp.OfficeName || u?.OfficeName || '',
      })
      .then((res: any) => {
        this.setState({inProgress: false});
        if (!res) {
          Alert.alert(
            'Registration Failed',
            'Unable to reach server. Please check connectivity and try again.',
          );
          return;
        }
        if (!res.error) {
          this.updateStateData({
            lastResult: {
              complaint_id: res.complaint_id,
              sampark_ref: res.sampark_ref,
              registered_by: res.registered_by,
            },
          });
          Alert.alert(
            'Synced to SAMPARK',
            `App ID: ${res.complaint_id}\nSAMPARK Ref: ${res.sampark_ref}`,
          );
        } else {
          Alert.alert(
            'Registration Failed',
            res.message || 'SAMPARK unavailable or validation failed.',
          );
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert(
          'Registration Failed',
          'Network error while registering complaint.',
        );
      });
  };

  protected renderScreen(): React.ReactNode {
    const {
      channel = 'SERVICE_STATION_WALKIN',
      latitude = 12.9141,
      longitude = 74.856,
      locationSource = 'ADDRESS_ONLY',
      priorityLevel = 'MEDIUM',
      lastResult,
    } = this.state.data;
    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
        <ScrollView contentContainerStyle={{padding: 12, paddingBottom: 40}}>
          <View
            style={{
              flexDirection: 'row',
              backgroundColor: '#e4ecf3',
              borderRadius: 8,
              padding: 4,
              marginBottom: 10,
            }}>
            {[
              {key: 'SERVICE_STATION_WALKIN', label: 'Walk-in Consumer'},
              {key: 'SERVICE_STATION_PHONE', label: 'Phone Call'},
            ].map(opt => (
              <TouchableOpacity
                key={opt.key}
                onPress={() => this.updateStateData({channel: opt.key as any})}
                style={{
                  flex: 1,
                  paddingVertical: 8,
                  borderRadius: 6,
                  alignItems: 'center',
                  backgroundColor:
                    channel === opt.key ? ColorTheme.AUTH_BLUE : 'transparent',
                }}>
                <Text
                  style={{
                    color:
                      channel === opt.key ? ColorTheme.WHITE : ColorTheme.BLACK,
                    fontWeight: 'bold',
                    fontSize: 12,
                  }}>
                  {opt.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <ShadowView style={{padding: 10, marginBottom: 10}}>
            <LabelTextInputRef
              label="Consumer Account ID (RAPDRP / Non-RAPDRP)"
              value={this.state.data.accountId}
              onChangeText={accountId => this.updateStateData({accountId})}
            />
            <TouchableOpacityButton
              disabled={this.state.inProgress}
              inProgress={this.state.inProgress}
              style={{
                backgroundColor: ColorTheme.AUTH_BLUE,
                height: 36,
                width: '100%',
                marginVertical: 6,
              }}
              textStyle={{fontSize: 13}}
              text="Fetch Consumer & Stored Bulk GPS"
              onPress={this.fetchConsumerAndGps}
            />
            <LabelTextInputRef
              label="Consumer Mobile Number"
              keyboardType="numeric"
              maxLength={10}
              value={this.state.data.mobileNumber}
              onChangeText={mobileNumber =>
                this.updateStateData({mobileNumber})
              }
            />
            <LabelTextInputRef
              label="Consumer Name"
              value={this.state.data.consumerName}
              onChangeText={consumerName =>
                this.updateStateData({consumerName})
              }
            />
            <LabelTextInputRef
              label="RR Number (Optional)"
              value={this.state.data.rrNumber}
              onChangeText={rrNumber => this.updateStateData({rrNumber})}
            />
            <LabelTextInputRef
              label="Address / Landmark (Fallback)"
              value={this.state.data.address}
              onChangeText={address => this.updateStateData({address})}
            />
          </ShadowView>

          <ShadowView style={{padding: 10, marginBottom: 10}}>
            <Picker
              labelText={Geti18Name('Category')}
              addEmptyOption={false}
              selectedValue={this.state.data.categoryId}
              options={this.categoryItems}
              labelKey="complaintcat_desc"
              valueKey="complaintcat_id"
              onValueChange={(id: any) => this.loadSubCategories(Number(id))}
            />
            <Picker
              labelText={Geti18Name('Subcategory')}
              addEmptyOption={false}
              selectedValue={this.state.data.subCategoryId}
              options={this.subcategoryItems}
              labelKey="complaintsubcat_name"
              valueKey="complaintsubcat_id"
              onValueChange={(subCategoryId: any) =>
                this.updateStateData({subCategoryId: Number(subCategoryId)})
              }
            />
            <Picker
              labelText="Priority"
              addEmptyOption={false}
              selectedValue={priorityLevel}
              options={[
                {label: 'HIGH (4h SLA)', val: 'HIGH'},
                {label: 'MEDIUM (12h SLA)', val: 'MEDIUM'},
                {label: 'LOW (24h SLA)', val: 'LOW'},
              ]}
              labelKey="label"
              valueKey="val"
              onValueChange={(val: any) =>
                this.updateStateData({priorityLevel: val})
              }
            />
          </ShadowView>

          <ShadowView style={{padding: 12, marginBottom: 12}}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <Text
                type="B"
                style={{
                  color: ColorTheme.AUTH_BLUE,
                  fontSize: 12,
                  flex: 1,
                  marginRight: 8,
                }}>
                {Geti18Name('PartB.ConsumerGpsPreview')} ({locationSource})
              </Text>
              <TouchableOpacity
                disabled={this.state.inProgress}
                onPress={this.onUseCurrentGps}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                  borderRadius: 6,
                  borderWidth: 1,
                  borderColor: ColorTheme.AUTH_BLUE,
                }}>
                <Text
                  style={{
                    color: ColorTheme.AUTH_BLUE,
                    fontSize: 11,
                    fontWeight: 'bold',
                  }}>
                  {Geti18Name('PartB.UseCurrentGps')}
                </Text>
              </TouchableOpacity>
            </View>
            <View
              style={{
                height: 150,
                borderRadius: 6,
                overflow: 'hidden',
                marginTop: 8,
              }}>
              <MapView
                provider={PROVIDER_GOOGLE}
                style={{flex: 1}}
                region={{
                  latitude,
                  longitude,
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                onPress={e => {
                  const c = e.nativeEvent?.coordinate;
                  if (c) {
                    this.updateStateData({
                      latitude: Number(c.latitude.toFixed(6)),
                      longitude: Number(c.longitude.toFixed(6)),
                      locationSource: 'CONSUMER_MAP_PIN',
                    });
                  }
                }}>
                <Marker
                  draggable
                  coordinate={{latitude, longitude}}
                  onDragEnd={e => {
                    const c = e.nativeEvent?.coordinate;
                    if (c) {
                      this.updateStateData({
                        latitude: Number(c.latitude.toFixed(6)),
                        longitude: Number(c.longitude.toFixed(6)),
                        locationSource: 'CONSUMER_MAP_PIN',
                      });
                    }
                  }}
                />
              </MapView>
            </View>
            <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK, marginTop: 4}}>
              Pin: {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)} (Tap map or drag pin)
            </Text>
            <LabelTextInputRef
              label={Geti18Name('Complaints_Screen.Description')}
              multiline
              value={this.state.data.description}
              onChangeText={description => this.updateStateData({description})}
            />
          </ShadowView>

          <TouchableOpacityButton
            disabled={this.state.inProgress}
            inProgress={this.state.inProgress}
            style={{
              backgroundColor: ColorTheme.AUTH_BLUE,
              width: '100%',
              height: 44,
              marginVertical: 6,
            }}
            textStyle={{fontSize: 15, fontWeight: 'bold'}}
            text={Geti18Name('PartB.RegisterPushSampark')}
            onPress={this.onSubmit}
          />

          {lastResult && (
            <ShadowView
              style={{
                padding: 12,
                marginTop: 10,
                borderWidth: 1.5,
                borderColor: ColorTheme.GREEN,
              }}>
              <Text style={{color: ColorTheme.GREEN, fontWeight: 'bold'}}>
                ✓ {Geti18Name('PartB.PushedSampark')}
              </Text>
              <Text style={{color: ColorTheme.BLACK, marginTop: 4}}>
                App ID: {lastResult.complaint_id}
              </Text>
              <Text style={{color: ColorTheme.AUTH_BLUE, fontWeight: 'bold'}}>
                SAMPARK Ref: {lastResult.sampark_ref}
              </Text>
              <TouchableOpacityButton
                style={{
                  backgroundColor: ColorTheme.AUTH_BLUE,
                  width: '100%',
                  height: 36,
                  marginTop: 8,
                }}
                textStyle={{fontSize: 12}}
                text={Geti18Name('PartB.LifecycleHistory')}
                onPress={() =>
                  this.props.navigation.navigate(
                    'ComplaintLifecycleDetailScreen',
                    {ccccomplaintid: lastResult.complaint_id},
                  )
                }
              />
            </ShadowView>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }
}
