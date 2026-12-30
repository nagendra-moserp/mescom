import React from 'react';
import {
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import UserContext, {resolveRoleCode} from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {PartBService} from '../../../../../business/api/PartBService';
import {PartBComplaintItem} from '../../../../../core/models/PartBModels';
import {
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {
  formatAgeMinutes,
  GetStatusColor,
  openGoogleMapsRoute,
  requestLocationPermission,
} from '../../../../../core/utility/Utilities';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  complaints?: PartBComplaintItem[];
  selectedStatus?: string;
  selectedComplaint?: PartBComplaintItem | null;
  errorMessage?: string;
  hasLocationPermission?: boolean;
}

const STATUS_PILLS = [
  {label: 'Open', val: 'OPEN'},
  {label: 'Allocated', val: 'ALLOCATED'},
  {label: 'In Progress', val: 'IN_PROGRESS'},
  {label: 'Escalated', val: 'ESCALATED'},
  {label: 'All', val: ''},
];

const DEFAULT_REGION = {
  latitude: 12.9141,
  longitude: 74.856,
  latitudeDelta: 0.25,
  longitudeDelta: 0.25,
};

function getComplaintCoords(item: PartBComplaintItem): {
  lat: number;
  lng: number;
} | null {
  const lat = Number(item.latitude || 0);
  const lng = Number(item.longitude || 0);
  if (!lat || !lng || Number.isNaN(lat) || Number.isNaN(lng)) {
    return null;
  }
  return {lat, lng};
}

function getMarkerPinColor(status?: string): string {
  const s = (status || '').toUpperCase();
  if (s === 'ESCALATED') {
    return '#dc2626';
  }
  if (s === 'RESOLVED' || s === 'VERIFIED' || s === 'CLOSED') {
    return '#16a34a';
  }
  if (s === 'IN_PROGRESS' || s === 'ACCEPTED') {
    return '#2563eb';
  }
  if (s === 'ALLOCATED') {
    return '#d97706';
  }
  return '#7c3aed';
}

export class ComplaintMapScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private partBService: PartBService;
  private mapRef: any;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.ComplaintMap'),
    ),
  });

  constructor(props: any) {
    super(props, {
      complaints: [],
      selectedStatus: 'OPEN',
      selectedComplaint: null,
      errorMessage: '',
    });
    this.partBService = new PartBService();
  }

  protected loadDataOnMount(): Promise<any> {
    requestLocationPermission()
      .then(granted => this.updateStateData({hasLocationPermission: granted}))
      .catch(() => {});
    return this.loadComplaints('OPEN');
  }

  private fitMapToMapped(
    mapped: Array<{item: PartBComplaintItem; coords: {lat: number; lng: number}}>,
  ) {
    if (!this.mapRef || mapped.length === 0) {
      return;
    }
    if (mapped.length === 1 && this.mapRef.animateToRegion) {
      this.mapRef.animateToRegion(
        {
          latitude: mapped[0].coords.lat,
          longitude: mapped[0].coords.lng,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        },
        400,
      );
    } else if (this.mapRef.fitToCoordinates) {
      this.mapRef.fitToCoordinates(
        mapped.map(m => ({latitude: m.coords.lat, longitude: m.coords.lng})),
        {
          edgePadding: {top: 60, right: 60, bottom: 60, left: 60},
          animated: true,
        },
      );
    }
  }

  private loadComplaints(status: string): Promise<void> {
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};
    const isPowerman = resolveRoleCode(u) === 'POWERMAN';
    this.setState({inProgress: true});

    const req = isPowerman
      ? this.partBService.getPowermanTasks(mobile).then((res: any) => ({
          error: res?.error,
          message: res?.message,
          complaints: Array.isArray(res?.tasks)
            ? status === 'OPEN'
              ? res.tasks.filter(
                  (t: any) =>
                    !['CLOSED', 'VERIFIED', 'RESOLVED'].includes(
                      (t.current_state || '').toUpperCase(),
                    ),
                )
              : status
              ? res.tasks.filter(
                  (t: any) =>
                    (t.current_state || '').toUpperCase() === status,
                )
              : res.tasks
            : [],
        }))
      : this.partBService.getOfficerComplaints({
          staff_mobileno: mobile,
          entity_id: emp.Entityid || u?.entity_id || 0,
          office_type: emp.officetype || u?.OfficeType || 0,
          status,
          sort_order: 'DESC',
        });

    return req
      .then((res: any) => {
        this.setState({inProgress: false});
        if (res && !res.error && Array.isArray(res.complaints)) {
          this.updateStateData({
            complaints: res.complaints,
            selectedStatus: status,
            selectedComplaint: null,
            errorMessage: '',
          });
          const mapped = res.complaints
            .map((item: PartBComplaintItem) => ({
              item,
              coords: getComplaintCoords(item),
            }))
            .filter((e: any) => e.coords !== null);
          this.fitMapToMapped(mapped);
        } else {
          this.updateStateData({
            complaints: [],
            selectedStatus: status,
            selectedComplaint: null,
            errorMessage: res?.message || 'Unable to load complaint locations.',
          });
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        this.updateStateData({
          complaints: [],
          selectedStatus: status,
          selectedComplaint: null,
          errorMessage: 'Network error loading complaint locations.',
        });
      });
  }

  protected renderScreen(): React.ReactNode {
    const {
      complaints = [],
      selectedStatus = 'OPEN',
      selectedComplaint = null,
      errorMessage = '',
      hasLocationPermission = false,
    } = this.state.data;

    const mapped = complaints
      .map(item => ({item, coords: getComplaintCoords(item)}))
      .filter(
        (entry): entry is {item: PartBComplaintItem; coords: {lat: number; lng: number}} =>
          entry.coords !== null,
      );

    const initialRegion =
      mapped.length > 0
        ? {
            latitude: mapped[0].coords.lat,
            longitude: mapped[0].coords.lng,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }
        : DEFAULT_REGION;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.filterBar}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingHorizontal: 10, paddingVertical: 8}}>
            {STATUS_PILLS.map(pill => {
              const active = selectedStatus === pill.val;
              return (
                <TouchableOpacity
                  key={pill.label}
                  onPress={() => this.loadComplaints(pill.val)}
                  style={[styles.pill, active && styles.pillActive]}>
                  <Text
                    type="T"
                    style={[styles.pillText, active && styles.pillTextActive]}>
                    {pill.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
          <View style={styles.countBar}>
            <Text type="T" style={styles.countText}>
              {mapped.length} pinned / {complaints.length} total complaints
            </Text>
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              {mapped.length > 0 && (
                <TouchableOpacity
                  onPress={() => this.fitMapToMapped(mapped)}
                  style={{marginRight: 14}}>
                  <Text type="T" style={styles.refreshText}>
                    Fit Pins
                  </Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity onPress={() => this.loadComplaints(selectedStatus)}>
                <Text type="T" style={styles.refreshText}>
                  Refresh
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {errorMessage ? (
          <View style={styles.banner}>
            <Text type="T" style={styles.bannerText}>
              {errorMessage}
            </Text>
          </View>
        ) : null}

        <View style={styles.mapWrapper}>
          <MapView
            ref={ref => {
              this.mapRef = ref;
            }}
            style={StyleSheet.absoluteFillObject}
            provider={PROVIDER_GOOGLE}
            showsUserLocation={hasLocationPermission}
            showsMyLocationButton={hasLocationPermission}
            initialRegion={initialRegion}>
            {mapped.map(({item, coords}) => (
              <Marker
                key={item.ccccomplaintid}
                coordinate={{latitude: coords.lat, longitude: coords.lng}}
                pinColor={getMarkerPinColor(item.current_state)}
                title={item.ccccomplaintid}
                description={
                  [item.category, item.current_state].filter(Boolean).join(' · ')
                }
                onPress={() => {
                  this.updateStateData({selectedComplaint: item});
                  if (this.mapRef?.animateToRegion) {
                    this.mapRef.animateToRegion(
                      {
                        latitude: coords.lat,
                        longitude: coords.lng,
                        latitudeDelta: 0.008,
                        longitudeDelta: 0.008,
                      },
                      350,
                    );
                  }
                }}
              />
            ))}
          </MapView>

          {mapped.length === 0 && !errorMessage && !this.state.inProgress ? (
            <View style={styles.emptyOverlay}>
              <Text type="T" style={styles.emptyText}>
                No complaints with GPS coordinates found for this filter.
              </Text>
            </View>
          ) : null}
        </View>

        {selectedComplaint ? (
          <ShadowView style={styles.detailCard}>
            <View style={styles.detailHeader}>
              <Text type="H" style={{color: ColorTheme.AUTH_BLUE, flex: 1}}>
                {selectedComplaint.ccccomplaintid}
              </Text>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor: GetStatusColor(
                      selectedComplaint.current_state || 'REGISTERED',
                    ),
                  },
                ]}>
                <Text type="T" style={styles.statusBadgeText}>
                  {selectedComplaint.current_state || 'REGISTERED'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => this.updateStateData({selectedComplaint: null})}
                style={{paddingLeft: 10, paddingVertical: 2}}>
                <Text
                  type="H"
                  style={{color: '#64748b', fontSize: 16, lineHeight: 18}}>
                  ✕
                </Text>
              </TouchableOpacity>
            </View>
            <Text type="T" style={styles.detailMeta}>
              {[
                selectedComplaint.category,
                selectedComplaint.sub_category,
                selectedComplaint.priority_level,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
            <Text type="T" style={styles.detailMeta}>
              Age: {formatAgeMinutes(selectedComplaint.age_minutes)}
              {selectedComplaint.assigned_powerman_name
                ? ` · Assigned: ${selectedComplaint.assigned_powerman_name}`
                : ''}
            </Text>
            {selectedComplaint.latitude && selectedComplaint.longitude ? (
              <Text type="T" style={styles.detailMeta}>
                GPS: {Number(selectedComplaint.latitude).toFixed(6)},{' '}
                {Number(selectedComplaint.longitude).toFixed(6)}
                {selectedComplaint.location_source
                  ? ` (${selectedComplaint.location_source})`
                  : ''}
              </Text>
            ) : null}
            {selectedComplaint.user_address ? (
              <Text type="T" style={styles.detailAddr} numberOfLines={2}>
                {selectedComplaint.user_address}
              </Text>
            ) : null}
            <View style={styles.detailActions}>
              <TouchableOpacityButton
                text={Geti18Name('PartB.OpenGoogleMaps')}
                style={{flex: 1, marginRight: 6, height: 38, marginVertical: 0}}
                textStyle={{fontSize: 13}}
                onPress={() => {
                  const coords = getComplaintCoords(selectedComplaint);
                  if (coords) {
                    openGoogleMapsRoute(coords.lat, coords.lng);
                  }
                }}
              />
              <TouchableOpacityButton
                text={Geti18Name('PartB.LifecycleHistory')}
                style={{
                  flex: 1,
                  marginLeft: 6,
                  height: 38,
                  marginVertical: 0,
                  backgroundColor: ColorTheme.AUTH_BLUE,
                }}
                textStyle={{fontSize: 13}}
                onPress={() =>
                  this.props.navigation.navigate(
                    'ComplaintLifecycleDetailScreen',
                    {ccccomplaintid: selectedComplaint.ccccomplaintid},
                  )
                }
              />
            </View>
          </ShadowView>
        ) : null}
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f8fb'},
  filterBar: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginRight: 8,
    backgroundColor: '#ffffff',
  },
  pillActive: {
    backgroundColor: ColorTheme.AUTH_BLUE,
    borderColor: ColorTheme.AUTH_BLUE,
  },
  pillText: {fontSize: 12, color: '#334155'},
  pillTextActive: {color: '#ffffff', fontWeight: '600'},
  countBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingBottom: 8,
  },
  countText: {fontSize: 12, color: '#475569'},
  refreshText: {fontSize: 12, color: ColorTheme.AUTH_BLUE, fontWeight: '600'},
  banner: {
    backgroundColor: '#fef2f2',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  bannerText: {fontSize: 12, color: '#b91c1c'},
  mapWrapper: {flex: 1, position: 'relative'},
  emptyOverlay: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 8,
    padding: 12,
    elevation: 2,
  },
  emptyText: {fontSize: 13, color: '#475569', textAlign: 'center'},
  detailCard: {
    backgroundColor: '#ffffff',
    padding: 12,
    margin: 10,
    borderRadius: 10,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  statusBadgeText: {color: '#ffffff', fontSize: 11, fontWeight: '600'},
  detailMeta: {fontSize: 12, color: '#475569', marginTop: 2},
  detailAddr: {fontSize: 12, color: '#64748b', marginTop: 4},
  detailActions: {
    flexDirection: 'row',
    marginTop: 10,
  },
});
