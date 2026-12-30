import React from 'react';
import {
  Alert,
  FlatList,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import UserContext from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {PartBService} from '../../../../../business/api/PartBService';
import {PartBComplaintItem} from '../../../../../core/models/PartBModels';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {
  calculateDistanceMeters,
  formatAgeMinutes,
  getCurrentPositionWithFallback,
  GetStatusColor,
  openGoogleMapsRoute,
  requestLocationPermission,
} from '../../../../../core/utility/Utilities';
import {enqueueOfflineAction} from '../../../../../core/utility/OfflineQueue';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  tasks?: PartBComplaintItem[];
  errorMessage?: string;
  attachedPhotos?: Record<string, string>;
}

const CACHED_TASKS_KEY = 'partb_powerman_cached_tasks_v1';

export class PowermanTaskListScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private partBService: PartBService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.AssignedComplaints'),
    ),
  });

  constructor(props: any) {
    super(props, {tasks: [], attachedPhotos: {}});
    this.partBService = new PartBService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.fetchTasks();
  }

  private fetchTasks(): Promise<void> {
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    const restoreCache = () =>
      AsyncStorage.getItem(CACHED_TASKS_KEY)
        .then(raw => {
          if (raw) {
            this.updateStateData({tasks: JSON.parse(raw)});
          }
        })
        .catch(() => {});
    if (!mobile) {
      return restoreCache();
    }
    return this.partBService
      .getPowermanTasks(mobile)
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.tasks)) {
          this.updateStateData({tasks: res.tasks, errorMessage: ''});
          return AsyncStorage.setItem(
            CACHED_TASKS_KEY,
            JSON.stringify(res.tasks),
          ).catch(() => {});
        }
        this.updateStateData({
          errorMessage:
            res?.message || 'Unable to refresh tasks. Showing cached data.',
        });
        return restoreCache();
      })
      .catch(() => {
        this.updateStateData({
          errorMessage: 'Network unavailable. Showing cached tasks.',
        });
        return restoreCache();
      });
  }

  private attachTheftPhoto(complaintId: string) {
    const handleResponse = (res: any) => {
      if (res?.didCancel) {
        return;
      }
      const b64 = res?.assets?.[0]?.base64;
      if (b64) {
        const next = {
          ...(this.state.data.attachedPhotos || {}),
          [complaintId]: b64,
        };
        this.updateStateData({attachedPhotos: next});
        Alert.alert(
          Geti18Name('Note'),
          'Proof photo attached. It will be uploaded on GPS Check-in.',
        );
      }
    };
    Alert.alert('Attach Proof Photo (Theft)', 'Choose photo source', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Camera',
        onPress: () =>
          launchCamera(
            {mediaType: 'photo', includeBase64: true, quality: 0.6},
            handleResponse,
          ),
      },
      {
        text: 'Gallery',
        onPress: () =>
          launchImageLibrary(
            {mediaType: 'photo', includeBase64: true, quality: 0.6},
            handleResponse,
          ),
      },
    ]);
  }

  private async handleFieldAction(
    item: PartBComplaintItem,
    action: 'ACCEPT' | 'START' | 'CHECKIN',
  ) {
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    const net = await NetInfo.fetch();
    const photoBase64 =
      action === 'CHECKIN'
        ? this.state.data.attachedPhotos?.[item.ccccomplaintid]
        : undefined;

    const saveOffline = async (lat?: number, lng?: number) => {
      await enqueueOfflineAction({
        staff_mobileno: mobile,
        ccccomplaintid: item.ccccomplaintid,
        action,
        latitude: lat,
        longitude: lng,
        photo_base64: photoBase64,
      });
      Alert.alert(
        'Saved Offline',
        `${action} saved locally with timestamp and will sync automatically when network returns.`,
      );
    };

    const sendOrQueue = async (lat?: number, lng?: number) => {
      if (!net.isConnected) {
        await saveOffline(lat, lng);
        return;
      }
      this.setState({inProgress: true});
      try {
        const clientActionId = `${item.ccccomplaintid}_${action}_${Date.now()}_${Math.random()
          .toString(36)
          .slice(2, 7)}`;
        const res: any = await this.partBService.executePowermanAction({
          staff_mobileno: mobile,
          ccccomplaintid: item.ccccomplaintid,
          action,
          latitude: lat,
          longitude: lng,
          photo_base64: photoBase64,
          client_timestamp: new Date().toISOString(),
          client_action_id: clientActionId,
        });
        this.setState({inProgress: false});
        if (!res) {
          Alert.alert(
            'Server Unreachable',
            `Could not reach the server. Save ${action} to Offline Queue to sync later?`,
            [
              {text: 'Cancel', style: 'cancel'},
              {
                text: 'Save Offline',
                onPress: () => {
                  saveOffline(lat, lng);
                },
              },
            ],
          );
          return;
        }
        Alert.alert(
          Geti18Name('Note'),
          res.message || (res.error ? 'Action failed.' : 'Action completed.'),
        );
        if (!res.error) {
          this.fetchTasks();
        }
      } catch {
        this.setState({inProgress: false});
        await saveOffline(lat, lng);
      }
    };

    if (action === 'CHECKIN') {
      const granted = await requestLocationPermission();
      if (!granted) {
        Alert.alert(
          'Location Permission Denied',
          'Allow location permission in app settings to perform GPS check-in.',
        );
        return;
      }
      this.setState({inProgress: true});
      try {
        const {latitude, longitude} = await getCurrentPositionWithFallback();
        this.setState({inProgress: false});
        if (item.latitude && item.longitude) {
          const dist = calculateDistanceMeters(
            latitude,
            longitude,
            Number(item.latitude),
            Number(item.longitude),
          );
          if (dist > 100) {
            Alert.alert(
              'Check-in Distance Notice',
              `You are ${dist}m from the complaint pin (advisory radius: 100m). Record check-in anyway?`,
              [
                {text: 'Cancel', style: 'cancel'},
                {
                  text: 'Record Check-in',
                  onPress: () => sendOrQueue(latitude, longitude),
                },
              ],
            );
            return;
          }
        }
        await sendOrQueue(latitude, longitude);
      } catch (err: any) {
        this.setState({inProgress: false});
        Alert.alert(
          'GPS Unavailable',
          err?.message || 'Enable location services to perform GPS check-in.',
        );
      }
    } else {
      await sendOrQueue();
    }
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
        <View
          style={{
            backgroundColor: '#fff8eb',
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderBottomWidth: 1,
            borderBottomColor: '#ffe0a3',
          }}>
          <Text style={{color: '#8a5600', fontSize: 12}}>
            {Geti18Name('PartB.ViewOnlyNotice')}
          </Text>
          {!!this.state.data.errorMessage && (
            <Text style={{color: ColorTheme.RED, fontSize: 11, marginTop: 2}}>
              {this.state.data.errorMessage}
            </Text>
          )}
        </View>
        <FlatList
          data={this.state.data.tasks}
          keyExtractor={(item, idx) => item.ccccomplaintid || String(idx)}
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              onRefresh={() => this.fetchTasks()}
            />
          }
          contentContainerStyle={{padding: 10, paddingBottom: 80}}
          ListEmptyComponent={
            <ShadowView style={{padding: 20, alignItems: 'center'}}>
              <Text>{Geti18Name('PartB.NoAssignedTasks')}</Text>
            </ShadowView>
          }
          renderItem={({item}) => (
            <ShadowView
              style={{
                padding: 12,
                marginBottom: 10,
                borderLeftWidth: 4,
                borderLeftColor: ColorTheme.AUTH_BLUE,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}>
                <Text type="B" style={{color: ColorTheme.BLACK, fontSize: 15}}>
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
                SAMPARK: {item.sampark_ref || item.ccccomplaintid} · Reg:{' '}
                {item.createdate || '-'} · Age:{' '}
                {formatAgeMinutes(item.age_minutes)}
              </Text>
              <Text style={{color: ColorTheme.BLACK, marginTop: 4}}>
                {item.category} › {item.sub_category}
              </Text>
              <Text style={{color: ColorTheme.GRAY_DARK, fontSize: 12}}>
                {item.user_name} ({item.mobile_no}) · {item.user_address}
              </Text>

              {!!item.latitude && !!item.longitude && (
                <Text
                  style={{
                    color: ColorTheme.AUTH_BLUE,
                    fontSize: 12,
                    marginTop: 4,
                  }}>
                  GPS: {Number(item.latitude).toFixed(5)},{' '}
                  {Number(item.longitude).toFixed(5)} (
                  {item.location_source || 'BULK'})
                </Text>
              )}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 10,
                }}>
                {!!item.latitude && !!item.longitude && (
                  <TouchableOpacityButton
                    style={{
                      flex: 1,
                      backgroundColor: ColorTheme.GREEN,
                      height: 36,
                      marginRight: 6,
                    }}
                    textStyle={{fontSize: 13}}
                    text={Geti18Name('PartB.OpenGoogleMaps')}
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
                    backgroundColor: ColorTheme.AUTH_BLUE,
                    height: 36,
                  }}
                  textStyle={{fontSize: 13}}
                  text={Geti18Name('PartB.GpsCheckin')}
                  onPress={() => this.handleFieldAction(item, 'CHECKIN')}
                />
              </View>

              {(item.category || '').toUpperCase().includes('THEFT') && (
                <TouchableOpacity
                  onPress={() => this.attachTheftPhoto(item.ccccomplaintid)}
                  style={{
                    marginTop: 6,
                    borderWidth: 1,
                    borderColor: ColorTheme.AUTH_BLUE,
                    borderRadius: 6,
                    paddingVertical: 6,
                    alignItems: 'center',
                    backgroundColor: this.state.data.attachedPhotos?.[
                      item.ccccomplaintid
                    ]
                      ? '#e0f2fe'
                      : '#ffffff',
                  }}>
                  <Text
                    style={{
                      color: ColorTheme.AUTH_BLUE,
                      fontSize: 12,
                      fontWeight: 'bold',
                    }}>
                    {this.state.data.attachedPhotos?.[item.ccccomplaintid]
                      ? 'Proof Photo Attached ✓ (Tap to change)'
                      : 'Attach Proof Photo (Theft Only)'}
                  </Text>
                </TouchableOpacity>
              )}

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginTop: 6,
                }}>
                <TouchableOpacity
                  disabled={
                    (item.current_state || '').toUpperCase() !== 'ALLOCATED'
                  }
                  onPress={() => this.handleFieldAction(item, 'ACCEPT')}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor:
                      (item.current_state || '').toUpperCase() === 'ALLOCATED'
                        ? ColorTheme.AUTH_BLUE
                        : ColorTheme.GRAY_LIGHT,
                    backgroundColor:
                      (item.current_state || '').toUpperCase() === 'ALLOCATED'
                        ? '#ffffff'
                        : '#f1f5f9',
                    opacity:
                      (item.current_state || '').toUpperCase() === 'ALLOCATED'
                        ? 1
                        : 0.55,
                    borderRadius: 6,
                    paddingVertical: 6,
                    alignItems: 'center',
                    marginRight: 4,
                  }}>
                  <Text
                    style={{
                      color:
                        (item.current_state || '').toUpperCase() === 'ALLOCATED'
                          ? ColorTheme.AUTH_BLUE
                          : ColorTheme.GRAY_DARK,
                      fontWeight: 'bold',
                      fontSize: 12,
                    }}>
                    {Geti18Name('PartB.AcceptTask')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={
                    !['ALLOCATED', 'ACCEPTED'].includes(
                      (item.current_state || '').toUpperCase(),
                    )
                  }
                  onPress={() => this.handleFieldAction(item, 'START')}
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: ['ALLOCATED', 'ACCEPTED'].includes(
                      (item.current_state || '').toUpperCase(),
                    )
                      ? ColorTheme.ORANGE
                      : ColorTheme.GRAY_LIGHT,
                    backgroundColor: ['ALLOCATED', 'ACCEPTED'].includes(
                      (item.current_state || '').toUpperCase(),
                    )
                      ? '#ffffff'
                      : '#f1f5f9',
                    opacity: ['ALLOCATED', 'ACCEPTED'].includes(
                      (item.current_state || '').toUpperCase(),
                    )
                      ? 1
                      : 0.55,
                    borderRadius: 6,
                    paddingVertical: 6,
                    alignItems: 'center',
                    marginHorizontal: 2,
                  }}>
                  <Text
                    style={{
                      color: ['ALLOCATED', 'ACCEPTED'].includes(
                        (item.current_state || '').toUpperCase(),
                      )
                        ? ColorTheme.ORANGE
                        : ColorTheme.GRAY_DARK,
                      fontWeight: 'bold',
                      fontSize: 12,
                    }}>
                    {Geti18Name('PartB.StartWork')}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() =>
                    this.props.navigation.navigate(
                      'ComplaintLifecycleDetailScreen',
                      {ccccomplaintid: item.ccccomplaintid},
                    )
                  }
                  style={{
                    flex: 1,
                    borderWidth: 1,
                    borderColor: ColorTheme.BLACK_LIGHT,
                    borderRadius: 6,
                    paddingVertical: 6,
                    alignItems: 'center',
                    marginLeft: 4,
                  }}>
                  <Text
                    style={{
                      color: ColorTheme.BLACK_LIGHT,
                      fontWeight: 'bold',
                      fontSize: 12,
                    }}>
                    {Geti18Name('PartB.Details')}
                  </Text>
                </TouchableOpacity>
              </View>
            </ShadowView>
          )}
        />
      </SafeAreaView>
    );
  }
}
