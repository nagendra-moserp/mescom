import React from 'react';
import {Alert, RefreshControl, SafeAreaView, ScrollView} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import UserContext from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../core/components/base-screen/BaseScreenComponent';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {HeaderComponent} from '../../../../../business/components/header/header';
import {PartBComplaintItem} from '../../../../../core/models/PartBModels';
import {
  flushOfflineQueue,
  getOfflineQueue,
} from '../../../../../core/utility/OfflineQueue';
import {openGoogleMapsRoute} from '../../../../../core/utility/Utilities';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  tasks?: PartBComplaintItem[];
  offlinePendingCount?: number;
}

const CACHED_TASKS_KEY = 'partb_powerman_cached_tasks_v1';

export class PowermanDashboardScreen extends BaseScreenComponent<screenDataModel> {
  private partBService: PartBService;
  private reconnectUnsubscribe: any;
  private isSyncingOffline = false;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {tasks: [], offlinePendingCount: 0});
    this.isEmployee = true;
    this.partBService = new PartBService();
  }

  componentDidMount() {
    super.componentDidMount();
    this.reconnectUnsubscribe = NetInfo.addEventListener(state => {
      if (state?.isConnected && (this.state.data.offlinePendingCount || 0) > 0) {
        this.onSyncOffline(true);
      }
    });
  }

  protected unloadComponent(): void {
    this.reconnectUnsubscribe?.();
  }

  protected loadData(): Promise<any> {
    const mobile = this.context.user?.CustomerData?.phoneno?.toString() || '';
    const loadTasks = mobile
      ? this.partBService
          .getPowermanTasks(mobile)
          .then((res: any) => {
            if (res && !res.error && Array.isArray(res.tasks)) {
              this.updateStateData({tasks: res.tasks});
              return AsyncStorage.setItem(
                CACHED_TASKS_KEY,
                JSON.stringify(res.tasks),
              ).catch(() => {});
            }
            return AsyncStorage.getItem(CACHED_TASKS_KEY).then(raw => {
              if (raw) {
                this.updateStateData({tasks: JSON.parse(raw)});
              }
            });
          })
          .catch(() =>
            AsyncStorage.getItem(CACHED_TASKS_KEY)
              .then(raw => {
                if (raw) {
                  this.updateStateData({tasks: JSON.parse(raw)});
                }
              })
              .catch(() => {}),
          )
      : Promise.resolve();
    return Promise.all([
      loadTasks,
      this.partBService.syncLivePermissions(
        this.context.user,
        this.context.setUser,
      ),
      getOfflineQueue()
        .then(q => this.updateStateData({offlinePendingCount: q.length}))
        .catch(() => {}),
    ]);
  }

  private onSyncOffline = (silent = false) => {
    if (this.isSyncingOffline) {
      return;
    }
    this.isSyncingOffline = true;
    this.setState({inProgress: true});
    flushOfflineQueue(item => this.partBService.executePowermanAction(item))
      .then(res => {
        this.isSyncingOffline = false;
        this.setState({inProgress: false});
        this.updateStateData({offlinePendingCount: res.remaining});
        if (!silent || res.synced > 0) {
          Alert.alert(
            Geti18Name('Note'),
            `Synced: ${res.synced}, Remaining: ${res.remaining}`,
          );
        }
        if (res.synced > 0) {
          this.loadData();
        }
      })
      .catch(() => {
        this.isSyncingOffline = false;
        this.setState({inProgress: false});
        if (!silent) {
          Alert.alert(Geti18Name('Note'), 'Offline sync failed. Will retry.');
        }
      });
  };

  protected renderScreen(): React.ReactNode {
    const {tasks = [], offlinePendingCount = 0} = this.state.data;
    const {CustomerData, OfficeName, EmployeeName} = this.context.user || {};
    const pendingAccept = tasks.filter(
      t => (t.current_state || '').toUpperCase() === 'ALLOCATED',
    ).length;
    const inProgress = tasks.filter(t =>
      ['ACCEPTED', 'IN_PROGRESS', 'IN-PROGRESS'].includes(
        (t.current_state || '').toUpperCase(),
      ),
    ).length;
    const nextTask = tasks[0];

    return (
      <React.Fragment>
        <HeaderComponent
          leftHeader={Geti18Name('PartB.PowermanHome')}
          navigation={this.props.navigation}
        />
        <SafeAreaView style={{flex: 1, backgroundColor: '#f5f8fb'}}>
          <ScrollView
            refreshControl={
              <RefreshControl
                refreshing={this.state.inProgress}
                onRefresh={() => this.loadData()}
              />
            }
            contentContainerStyle={{padding: 12, paddingBottom: 80}}>
            <View
              style={{
                backgroundColor: ColorTheme.AUTH_BLUE,
                borderRadius: 10,
                padding: 14,
                marginBottom: 12,
              }}>
              <Text
                style={{color: '#b8e6ff', fontSize: 11, fontWeight: 'bold'}}>
                {Geti18Name('PartB.PowermanBanner')}
              </Text>
              <Text
                type="H"
                style={{color: ColorTheme.WHITE, marginTop: 2, fontSize: 18}}>
                {EmployeeName || CustomerData?.name || 'Field Powerman'}
              </Text>
              <Text style={{color: '#dff3ff', fontSize: 13}}>
                {OfficeName || 'MESCOM Section'} · {CustomerData?.phoneno}
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 10,
                  paddingTop: 8,
                  borderTopWidth: 1,
                  borderTopColor: 'rgba(255,255,255,0.2)',
                }}>
                <Text style={{color: '#ffffff', fontSize: 12}}>
                  {Geti18Name('PartB.OfflineQueue')}: {offlinePendingCount}{' '}
                  {Geti18Name('PartB.Pending')}
                </Text>
                <TouchableOpacity onPress={() => this.onSyncOffline(false)}>
                  <Text
                    style={{
                      color: '#b8e6ff',
                      fontSize: 12,
                      fontWeight: 'bold',
                      textDecorationLine: 'underline',
                    }}>
                    {Geti18Name('PartB.SyncNow')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}>
              <ShadowView style={{flex: 1, padding: 12, marginRight: 6}}>
                <Text type="B" style={{color: ColorTheme.AUTH_BLUE}}>
                  {Geti18Name('PartB.Assigned')}
                </Text>
                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: ColorTheme.AUTH_BLUE,
                    marginTop: 8,
                  }}>
                  {tasks.length}
                </Text>
              </ShadowView>
              <ShadowView style={{flex: 1, padding: 12, marginHorizontal: 3}}>
                <Text type="B" style={{color: ColorTheme.RED}}>
                  {Geti18Name('PartB.PendingAccept')}
                </Text>
                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: ColorTheme.RED,
                    marginTop: 8,
                  }}>
                  {pendingAccept}
                </Text>
              </ShadowView>
              <ShadowView style={{flex: 1, padding: 12, marginLeft: 6}}>
                <Text type="B" style={{color: ColorTheme.ORANGE}}>
                  {Geti18Name('PartB.InProgress')}
                </Text>
                <Text
                  style={{
                    fontSize: 28,
                    fontWeight: 'bold',
                    color: ColorTheme.ORANGE,
                    marginTop: 8,
                  }}>
                  {inProgress}
                </Text>
              </ShadowView>
            </View>

            {nextTask && (
              <ShadowView
                style={{
                  padding: 12,
                  marginBottom: 12,
                  borderLeftWidth: 4,
                  borderLeftColor: ColorTheme.RED,
                }}>
                <Text type="B" style={{color: ColorTheme.BLACK}}>
                  Next Task · {nextTask.ccccomplaintid}
                </Text>
                <Text style={{color: ColorTheme.GRAY_DARK, marginTop: 4}}>
                  {nextTask.category} › {nextTask.sub_category}
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginTop: 10,
                  }}>
                  {!!nextTask.latitude && !!nextTask.longitude && (
                    <TouchableOpacityButton
                      style={{
                        flex: 1,
                        backgroundColor: ColorTheme.GREEN,
                        marginRight: 6,
                      }}
                      textStyle={{fontSize: 13}}
                      text={Geti18Name('PartB.OpenGoogleMaps')}
                      onPress={() =>
                        openGoogleMapsRoute(
                          nextTask.latitude as any,
                          nextTask.longitude as any,
                        )
                      }
                    />
                  )}
                  <TouchableOpacityButton
                    style={{
                      flex: 1,
                      backgroundColor: ColorTheme.AUTH_BLUE,
                    }}
                    textStyle={{fontSize: 13}}
                    text={Geti18Name('PartB.DetailsAndGps')}
                    onPress={() =>
                      this.props.navigation.navigate(
                        'ComplaintLifecycleDetailScreen',
                        {ccccomplaintid: nextTask.ccccomplaintid},
                      )
                    }
                  />
                </View>
              </ShadowView>
            )}

            <TouchableOpacityButton
              style={{backgroundColor: ColorTheme.AUTH_BLUE, width: '100%'}}
              text={Geti18Name('PartB.AssignedComplaints')}
              onPress={() =>
                this.props.navigation.navigate('PowermanTaskListScreen')
              }
            />
          </ScrollView>
        </SafeAreaView>
      </React.Fragment>
    );
  }
}
