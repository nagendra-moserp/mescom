import React from 'react';
import {
  Alert,
  Platform,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Share,
  StyleSheet,
} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import UserContext from '../../../../../context/UserContext';
import {ScreenDataModel} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {PartBService} from '../../../../../business/api/PartBService';
import {
  PartBComplaintItem,
  PowermanWorkloadItem,
} from '../../../../../core/models/PartBModels';
import {
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../../core/theme/Themed';
import {ColorTheme} from '../../../../../core/theme/Colors';
import {GetStatusColor} from '../../../../../core/utility/Utilities';
import {GetEmployeeStackOptions} from '../../../../../navigation/NavigationUtilityFunctions';
import {Geti18Name} from '../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  complaints?: PartBComplaintItem[];
  powermen?: PowermanWorkloadItem[];
  selectedStatus?: string;
  errorMessage?: string;
}

const REPORT_FILTERS = [
  {label: 'All', val: ''},
  {label: 'Open', val: 'OPEN'},
  {label: 'Escalated', val: 'ESCALATED'},
  {label: 'Resolved', val: 'RESOLVED'},
  {label: 'Closed', val: 'CLOSED'},
];

function groupCounts(items: string[]): Array<{key: string; count: number}> {
  const map: Record<string, number> = {};
  items.forEach(raw => {
    const key = (raw || 'Unspecified').toString().trim() || 'Unspecified';
    map[key] = (map[key] || 0) + 1;
  });
  return Object.keys(map)
    .map(key => ({key, count: map[key]}))
    .sort((a, b) => b.count - a.count);
}

export class OfficerReportsScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private partBService: PartBService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      true,
      Geti18Name('PartB.OfficerReports'),
    ),
  });

  constructor(props: any) {
    super(props, {
      complaints: [],
      powermen: [],
      selectedStatus: '',
      errorMessage: '',
    });
    this.partBService = new PartBService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.loadReport('');
  }

  private loadReport(status: string): Promise<any> {
    const u: any = this.context.user || {};
    const mobile = u?.CustomerData?.phoneno?.toString() || '';
    const emp = u?.employeeData || {};
    const entityId = emp.Entityid || u?.entity_id || 0;
    const officeType = emp.officetype || u?.OfficeType || 0;
    this.setState({inProgress: true});

    const complaintsReq = this.partBService
      .getOfficerComplaints({
        staff_mobileno: mobile,
        entity_id: entityId,
        office_type: officeType,
        status,
        sort_order: 'DESC',
      })
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.complaints)) {
          this.updateStateData({
            complaints: res.complaints,
            selectedStatus: status,
            errorMessage: '',
          });
        } else {
          this.updateStateData({
            complaints: [],
            selectedStatus: status,
            errorMessage: res?.message || 'Unable to load report data.',
          });
        }
      })
      .catch(() => {
        this.updateStateData({
          complaints: [],
          selectedStatus: status,
          errorMessage: 'Network error loading report data.',
        });
      });

    const workloadReq = this.partBService
      .getPowermanWorkload(entityId, mobile)
      .then((res: any) => {
        if (res && !res.error && Array.isArray(res.powermen)) {
          this.updateStateData({powermen: res.powermen});
        }
      })
      .catch(() => {});

    return Promise.all([complaintsReq, workloadReq]).finally(() => {
      this.setState({inProgress: false});
    });
  }

  private onExportCsv = async () => {
    const {complaints = []} = this.state.data;
    if (complaints.length === 0) {
      Alert.alert(Geti18Name('Note'), 'No complaints available to export.');
      return;
    }
    const header =
      'ComplaintID,AccountID,Category,SubCategory,Status,Priority,AgeMinutes,AssignedTo';
    const escapeCsv = (val: any) =>
      `"${String(val ?? '').replace(/"/g, '""').replace(/\r?\n/g, ' ')}"`;
    const rows = complaints.map(c =>
      [
        c.ccccomplaintid || '',
        c.accountid || '',
        c.category || '',
        c.sub_category || '',
        c.current_state || '',
        c.priority_level || '',
        c.age_minutes ?? '',
        c.assigned_powerman_name || '',
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csv = [header, ...rows].join('\n');
    const dateTag = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const fileName = `MESCOM_Complaint_Report_${dateTag}.csv`;
    const dirs = ReactNativeBlobUtil.fs.dirs;
    const filePath = `${dirs.CacheDir}/${fileName}`;
    try {
      await ReactNativeBlobUtil.fs.writeFile(filePath, csv, 'utf8');
      if (Platform.OS === 'android') {
        try {
          await ReactNativeBlobUtil.MediaCollection.copyToMediaStore(
            {
              name: fileName,
              parentFolder: '',
              mimeType: 'text/csv',
            },
            'Download',
            filePath,
          );
        } catch {}
        try {
          await ReactNativeBlobUtil.android.actionViewIntent(
            filePath,
            'text/csv',
          );
        } catch {
          Alert.alert(
            'CSV Exported',
            `Saved ${fileName} to your Downloads folder.`,
          );
        }
      } else {
        await Share.share({
          title: fileName,
          url: `file://${filePath}`,
        });
      }
    } catch {
      Alert.alert(Geti18Name('Note'), 'Unable to export CSV file.');
    }
  };

  protected renderScreen(): React.ReactNode {
    const {
      complaints = [],
      powermen = [],
      selectedStatus = '',
      errorMessage = '',
    } = this.state.data;

    const total = complaints.length;
    const escalatedCount = complaints.filter(
      c => (c.current_state || '').toUpperCase() === 'ESCALATED',
    ).length;
    const closedCount = complaints.filter(c =>
      ['RESOLVED', 'VERIFIED', 'CLOSED'].includes(
        (c.current_state || '').toUpperCase(),
      ),
    ).length;
    const openCount = total - closedCount;

    const statusBreakdown = groupCounts(
      complaints.map(c => (c.current_state || 'REGISTERED').toUpperCase()),
    );
    const categoryBreakdown = groupCounts(
      complaints.map(c => c.category || 'Uncategorized'),
    ).slice(0, 8);

    return (
      <SafeAreaView style={styles.container}>
        <ScrollView
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              onRefresh={() => this.loadReport(selectedStatus)}
            />
          }
          contentContainerStyle={{padding: 12, paddingBottom: 40}}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{marginBottom: 12}}>
            {REPORT_FILTERS.map(pill => {
              const active = selectedStatus === pill.val;
              return (
                <TouchableOpacity
                  key={pill.label}
                  onPress={() => this.loadReport(pill.val)}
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

          {errorMessage ? (
            <View style={styles.banner}>
              <Text type="T" style={styles.bannerText}>
                {errorMessage}
              </Text>
            </View>
          ) : null}

          <View style={styles.kpiRow}>
            <ShadowView style={styles.kpiCard}>
              <Text type="H" style={{color: ColorTheme.AUTH_BLUE}}>
                {total}
              </Text>
              <Text type="T" style={styles.kpiLabel}>
                {Geti18Name('PartB.Total')}
              </Text>
            </ShadowView>
            <ShadowView style={styles.kpiCard}>
              <Text type="H" style={{color: '#d97706'}}>
                {openCount}
              </Text>
              <Text type="T" style={styles.kpiLabel}>
                {Geti18Name('PartB.Open')}
              </Text>
            </ShadowView>
            <ShadowView style={styles.kpiCard}>
              <Text type="H" style={{color: '#dc2626'}}>
                {escalatedCount}
              </Text>
              <Text type="T" style={styles.kpiLabel}>
                {Geti18Name('PartB.Escalated')}
              </Text>
            </ShadowView>
            <ShadowView style={styles.kpiCard}>
              <Text type="H" style={{color: '#16a34a'}}>
                {closedCount}
              </Text>
              <Text type="T" style={styles.kpiLabel}>
                {Geti18Name('PartB.Closed')}
              </Text>
            </ShadowView>
          </View>

          <ShadowView style={styles.sectionCard}>
            <Text type="H" style={styles.sectionTitle}>
              {Geti18Name('PartB.StatusBreakdown')}
            </Text>
            {statusBreakdown.length === 0 ? (
              <Text type="T" style={styles.muted}>
                No complaints in selected scope.
              </Text>
            ) : (
              statusBreakdown.map(row => {
                const pct = total > 0 ? Math.round((row.count / total) * 100) : 0;
                return (
                  <View key={row.key} style={styles.barRow}>
                    <View style={styles.barLabelRow}>
                      <Text type="T" style={styles.barLabel}>
                        {row.key}
                      </Text>
                      <Text type="T" style={styles.barCount}>
                        {row.count} ({pct}%)
                      </Text>
                    </View>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          {
                            width: `${pct}%`,
                            backgroundColor: GetStatusColor(row.key),
                          },
                        ]}
                      />
                    </View>
                  </View>
                );
              })
            )}
          </ShadowView>

          <ShadowView style={styles.sectionCard}>
            <Text type="H" style={styles.sectionTitle}>
              {Geti18Name('PartB.CategoryBreakdown')}
            </Text>
            {categoryBreakdown.length === 0 ? (
              <Text type="T" style={styles.muted}>
                No categories to display.
              </Text>
            ) : (
              categoryBreakdown.map(row => (
                <View key={row.key} style={styles.listRow}>
                  <Text type="T" style={{flex: 1, color: '#1e293b'}}>
                    {row.key}
                  </Text>
                  <Text type="T" style={styles.countBadge}>
                    {row.count}
                  </Text>
                </View>
              ))
            )}
          </ShadowView>

          <ShadowView style={styles.sectionCard}>
            <Text type="H" style={styles.sectionTitle}>
              {Geti18Name('PartB.PowermanWorkload')}
            </Text>
            {powermen.length === 0 ? (
              <Text type="T" style={styles.muted}>
                No Powermen mapped to this office.
              </Text>
            ) : (
              powermen.map(p => (
                <View key={String(p.staff_id)} style={styles.listRow}>
                  <View style={{flex: 1}}>
                    <Text type="T" style={{color: '#1e293b', fontWeight: '600'}}>
                      {p.staff_name}
                    </Text>
                    <Text type="T" style={styles.muted}>
                      {p.staff_mobileno}
                    </Text>
                  </View>
                  <Text type="T" style={styles.countBadge}>
                    {p.open_tasks} open
                  </Text>
                </View>
              ))
            )}
          </ShadowView>

          <TouchableOpacityButton
            text="Export / Share CSV Report"
            style={{
              marginTop: 8,
              marginBottom: 16,
              width: '100%',
              height: 44,
              backgroundColor: ColorTheme.AUTH_BLUE,
            }}
            textStyle={{fontSize: 15, fontWeight: 'bold'}}
            onPress={this.onExportCsv}
          />
        </ScrollView>
      </SafeAreaView>
    );
  }
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f8fb'},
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
  banner: {
    backgroundColor: '#fef2f2',
    padding: 10,
    borderRadius: 8,
    marginBottom: 10,
  },
  bannerText: {fontSize: 12, color: '#b91c1c'},
  kpiRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  kpiCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 6,
    marginHorizontal: 3,
    alignItems: 'center',
  },
  kpiLabel: {fontSize: 11, color: '#64748b', marginTop: 2},
  sectionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    color: ColorTheme.AUTH_BLUE,
    marginBottom: 8,
    fontSize: 15,
  },
  muted: {fontSize: 12, color: '#64748b'},
  barRow: {marginBottom: 8},
  barLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  barLabel: {fontSize: 12, color: '#334155'},
  barCount: {fontSize: 12, color: '#475569', fontWeight: '600'},
  barTrack: {
    height: 8,
    backgroundColor: '#e2e8f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {height: 8, borderRadius: 4},
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  countBadge: {
    fontSize: 12,
    fontWeight: '600',
    color: ColorTheme.AUTH_BLUE,
  },
});
