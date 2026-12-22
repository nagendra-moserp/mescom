import React from 'react';
import {Platform, RefreshControl, SafeAreaView, ScrollView} from 'react-native';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';
import UserContext from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  ShadowView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {
  formatAgeMinutes,
  GetStatusColor,
  openGoogleMapsRoute,
} from '../../../../../core/utility/Utilities';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  complaint?: any;
  history?: any[];
  allocations?: any[];
  errorMessage?: string;
}

export class ComplaintLifecycleDetailScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private partBService: PartBService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.LifecycleHistory'),
    ),
  });

  constructor(props: any) {
    super(props, {history: [], allocations: []});
    this.partBService = new PartBService();
  }

  protected loadDataOnMount(): Promise<any> {
    const id = this.props.route?.params?.ccccomplaintid;
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    if (!id) {
      this.updateStateData({errorMessage: 'Complaint ID missing.'});
      return Promise.resolve();
    }
    return this.partBService
      .getComplaintDetail(id, mobile)
      .then((res: any) => {
        if (res && !res.error && res.detail?.complaint?.[0]) {
          this.updateStateData({
            complaint: res.detail.complaint[0],
            history: res.detail.history || [],
            allocations: res.detail.allocations || [],
            errorMessage: '',
          });
        } else {
          this.updateStateData({
            errorMessage: res?.message || 'Unable to load complaint details.',
          });
        }
      })
      .catch(() => {
        this.updateStateData({
          errorMessage: 'Network error loading complaint details.',
        });
      });
  }

  protected renderScreen(): React.ReactNode {
    const {
      complaint,
      history = [],
      allocations = [],
      errorMessage = '',
    } = this.state.data;
    const lat = Number(complaint?.ActiveLatitude || complaint?.user_latitude || 0);
    const lng = Number(
      complaint?.ActiveLongitude || complaint?.user_longitude || 0,
    );
    const hasCoords = Boolean(lat && lng);

    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              onRefresh={() => {
                this.setState({inProgress: true});
                this.loadDataOnMount().then(() =>
                  this.setState({inProgress: false}),
                );
              }}
            />
          }
          contentContainerStyle={{padding: 12, paddingBottom: 40}}>
          {!!errorMessage && (
            <ShadowView
              style={{
                padding: 10,
                marginBottom: 10,
                borderLeftWidth: 4,
                borderLeftColor: ColorTheme.RED,
              }}>
              <Text style={{color: ColorTheme.RED, fontSize: 12}}>
                {errorMessage}
              </Text>
            </ShadowView>
          )}
          <ShadowView style={{padding: 12, marginBottom: 10}}>
            <View
              style={{flexDirection: 'row', justifyContent: 'space-between'}}>
              <Text type="H" style={{color: ColorTheme.BLACK}}>
                {complaint?.ccccomplaintid || '-'}
              </Text>
              <Text
                style={{
                  color: GetStatusColor(complaint?.normalized_state),
                  fontWeight: 'bold',
                }}>
                {complaint?.normalized_state || '-'}
              </Text>
            </View>
            <Text style={{color: ColorTheme.AUTH_BLUE, fontSize: 12}}>
              SAMPARK Ref: {complaint?.sampark_ref || complaint?.ccccomplaintid || '-'}
            </Text>
            <Text style={{color: ColorTheme.GRAY_DARK, fontSize: 12}}>
              Reg: {complaint?.createdate || '-'} · Channel:{' '}
              {complaint?.channel || 'CONSUMER_APP'}
            </Text>
            {(!!complaint?.category || !!complaint?.sub_category) && (
              <Text style={{color: ColorTheme.BLACK, fontSize: 13, marginTop: 4}}>
                {complaint?.category || '-'} › {complaint?.sub_category || '-'}
              </Text>
            )}
            <Text style={{color: ColorTheme.GRAY_DARK, fontSize: 12}}>
              Priority: {complaint?.priority_level || 'MEDIUM'} · Age:{' '}
              {formatAgeMinutes(complaint?.age_minutes)}
              {complaint?.sla_due_time ? ` · SLA: ${complaint.sla_due_time}` : ''}
            </Text>
            {(!!complaint?.user_name || !!complaint?.mobile_no) && (
              <Text style={{color: ColorTheme.GRAY_DARK, fontSize: 12}}>
                Consumer: {complaint?.user_name || '-'}
                {complaint?.mobile_no ? ` (${complaint.mobile_no})` : ''}
              </Text>
            )}
            {!!complaint?.user_address && (
              <Text style={{color: ColorTheme.GRAY_DARK, fontSize: 12}}>
                Address: {complaint.user_address}
              </Text>
            )}
            {!!complaint?.assigned_powerman_name && (
              <Text style={{color: ColorTheme.AUTH_BLUE, fontSize: 12}}>
                Assigned Powerman: {complaint.assigned_powerman_name}
              </Text>
            )}
          </ShadowView>

          <ShadowView style={{padding: 12, marginBottom: 10}}>
            <Text type="B" style={{color: ColorTheme.AUTH_BLUE}}>
              GPS Coordinates & Audit Precedence
            </Text>
            {hasCoords && (
              <View
                style={{
                  height: 150,
                  borderRadius: 6,
                  overflow: 'hidden',
                  marginVertical: 8,
                }}>
                <MapView
                  provider={
                    Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined
                  }
                  style={{flex: 1}}
                  region={{
                    latitude: lat,
                    longitude: lng,
                    latitudeDelta: 0.008,
                    longitudeDelta: 0.008,
                  }}>
                  <Marker
                    coordinate={{latitude: lat, longitude: lng}}
                    title="Active Location"
                  />
                  {!!complaint?.BulkLatitude && !!complaint?.BulkLongitude && (
                    <Marker
                      coordinate={{
                        latitude: Number(complaint.BulkLatitude),
                        longitude: Number(complaint.BulkLongitude),
                      }}
                      pinColor={ColorTheme.AUTH_BLUE}
                      title="Bulk Master Data"
                    />
                  )}
                </MapView>
              </View>
            )}
            <Text style={{fontSize: 12, color: ColorTheme.BLACK}}>
              Active ({complaint?.ActiveSource || 'BULK'}): {lat || '-'},{' '}
              {lng || '-'}
            </Text>
            {!!complaint?.BulkLatitude && (
              <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                Retained Bulk Master: {complaint.BulkLatitude},{' '}
                {complaint.BulkLongitude}
              </Text>
            )}
            {!!complaint?.DeviceLatitude && !!complaint?.DeviceLongitude && (
              <Text style={{fontSize: 11, color: ColorTheme.GRAY_DARK}}>
                Retained Device GPS: {complaint.DeviceLatitude},{' '}
                {complaint.DeviceLongitude}
              </Text>
            )}
            {!!complaint?.CheckInLatitude && (
              <Text style={{fontSize: 11, color: ColorTheme.GREEN}}>
                Powerman Check-in: {complaint.CheckInLatitude},{' '}
                {complaint.CheckInLongitude} ({complaint.CheckInDistanceMeters}
                m)
              </Text>
            )}
            {hasCoords && (
              <TouchableOpacityButton
                style={{
                  backgroundColor: ColorTheme.GREEN,
                  width: '100%',
                  marginTop: 8,
                }}
                text={Geti18Name('PartB.OpenGoogleMaps')}
                onPress={() => openGoogleMapsRoute(lat, lng)}
              />
            )}
          </ShadowView>

          <ShadowView style={{padding: 12, marginBottom: 10}}>
            <Text
              type="B"
              style={{color: ColorTheme.AUTH_BLUE, marginBottom: 6}}>
              Status History
            </Text>
            {history.length === 0 ? (
              <Text style={{fontSize: 12, color: ColorTheme.GRAY_DARK}}>
                No status transitions recorded yet.
              </Text>
            ) : (
              history.map((h, idx) => (
                <View
                  key={idx}
                  style={{
                    borderLeftWidth: 2,
                    borderLeftColor: ColorTheme.AUTH_BLUE,
                    paddingLeft: 8,
                    marginBottom: 8,
                  }}>
                  <Text style={{fontWeight: 'bold', color: ColorTheme.BLACK}}>
                    {h.ToState} · {h.ChangedOn}
                  </Text>
                  <Text style={{fontSize: 12, color: ColorTheme.GRAY_DARK}}>
                    {h.ChangedBy}: {h.Remarks || '-'}
                  </Text>
                </View>
              ))
            )}
          </ShadowView>

          {allocations.length > 0 && (
            <ShadowView style={{padding: 12}}>
              <Text
                type="B"
                style={{color: ColorTheme.AUTH_BLUE, marginBottom: 6}}>
                Allocation History
              </Text>
              {allocations.map((a, idx) => (
                <Text
                  key={idx}
                  style={{fontSize: 12, color: ColorTheme.BLACK, marginBottom: 4}}>
                  {a.AllocationType} → {a.AllocatedToName} (by {a.AllocatedByName}
                  ) · {a.AllocationStatus}
                  {a.AllocatedOn ? ` · ${a.AllocatedOn}` : ''}
                  {a.Remarks ? ` — ${a.Remarks}` : ''}
                </Text>
              ))}
            </ShadowView>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }
}
