import React from 'react';

import {Alert, FlatList, Linking, Platform, RefreshControl} from 'react-native';

import UserContext, {hasActivityPermission} from '../../../../../../../context/UserContext';

import {GetEmployeeStackOptions} from '../../../../../../../navigation/NavigationUtilityFunctions';
import {GetEmployeeHomeButtonScreenHeaderStyle} from '../../../../../../../navigation/NavigationUtilityFunctions';

import {ComplaintService} from '../../../../../../../business/api/ComplaintService';
import {ERROR_MESSAGE} from '../../../../../../../business/constants/ErrorMessages';
import {ScreenDataModel} from '../../../../../../../core/models/BaseScreenModel';
import {BaseStyle} from '../../../../../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../../../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../../../../../core/theme/LabelTextInput';
import {BaseScreenStyle} from '../../../../../../../core/theme/StyledText';
import {
  View,
  ShadowView,
  Text,
  TouchableOpacityButton,
  Icon,
  TouchableOpacity,
  ActivityIndicator,
  RadioButton,
} from '../../../../../../../core/theme/Themed';
import {
  GetStatusColor,
  openGoogleMapsRoute,
} from '../../../../../../../core/utility/Utilities';
import {Styles} from './EmployeeComplaintsScreenStyle';
import {Modal} from '../../../../../../../core/components/modal/ModalComponent';
import {Geti18Name} from '../../../../../../../i18n/i18n';
import {BaseScreenComponentNoFeedbackOnMount} from '../../../../../../../core/components/base-screen/BaseScreenComponentNoFeedbackOnMount';

interface ComplaintEmployee {
  category: string;
  createdate: string;
  docketno: string;
  mobile_no: string;
  status: string;
  docketstatus: string;
  status_description: string;
  sub_category: string;
  updated_time: string;
  ccccomplaintid: string;
  flag: string;
  officetype: string;
  usercomplaintid: string;
  user_longitude: string;
  user_latitude: string;
}

interface screenDataModel extends ScreenDataModel {
  type?: string;
  pageNo?: number;
  complaints?: Array<ComplaintEmployee>;
  complaint?: ComplaintEmployee;
  isComplaintUpdateModalVisible?: boolean;
  description?: string;
  complaintStatus?: 'IN-PROGRESS' | 'RESOLVED';
  loadingMore?: boolean;
}

export class EmployeeComplaintsScreen extends BaseScreenComponentNoFeedbackOnMount<screenDataModel> {
  private complaintService: ComplaintService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(navigation, true, Geti18Name('Complaints')),
    ...GetEmployeeHomeButtonScreenHeaderStyle(navigation, route),
  });
  constructor(props: any) {
    super(props, {
      type: props.route.params.type || 'opened',
      complaints: [] as any,
      isComplaintUpdateModalVisible: false,
      complaintStatus: 'IN-PROGRESS',
    });
    this.complaintService = new ComplaintService();
    // this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    return this.getComplaintsList();
  }

  protected renderScreen(): React.ReactNode {
    return <View style={Styles.container}>{this.renderComplaints()}</View>;
  }

  private renderComplaints(): React.ReactNode {
    const {complaints} = this.state.data;
    return (
      <View style={{flex: 1}}>
        {this.renderComplaintUpdateModal()}
        <FlatList
          data={complaints}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{elevation: 5}}>{this.renderComplaint(item)}</View>
          )}
          ListEmptyComponent={this.renderEmptyComplaints() as any}
          refreshControl={
            <RefreshControl
              refreshing={this.state.inProgress}
              colors={[ColorTheme.BLUE]}
              onRefresh={() => {
                this.setState({inProgress: true});
                this.loadData().then(() => {
                  this.setState({inProgress: false});
                });
              }}
            />
          }
          onEndReached={this.handleLoadMore}
          onEndReachedThreshold={0.5}
          initialNumToRender={4}
          ListFooterComponent={this.renderFooter}
        />
      </View>
    );
  }

  private renderComplaint(item: ComplaintEmployee): React.ReactNode {
    const canUpdateByRole = hasActivityPermission(
      this.context.user,
      'UPDATE_STATUS',
    );
    const isComplaintUpdateDisabled =
      !canUpdateByRole ||
      (this.context.user.employeeData.officetype != 5 &&
        this.context.user.employeeData.officetype != 6);
    return (
      <ShadowView style={Styles.complaintContainer}>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Complaint ID')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.ccccomplaintid || '-'}
            </Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Category')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.category}</Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Subcategory')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.sub_category}
            </Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Phone Number')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.mobile_no}</Text>
          </View>
        </View>

        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Created')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>{item.createdate}</Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Complaints_Screen.Updated')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: ColorTheme.GRAY_DARK}}>
              {item.updated_time}
            </Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Status')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text style={{color: GetStatusColor(item.docketstatus)}}>
              {item.docketstatus}
            </Text>
          </View>
        </View>
        <View style={Styles.dataRow}>
          <View style={{flex: 1}}>
            <Text style={{color: ColorTheme.BLUE, fontSize: 16}}>
              {Geti18Name('Description')}
            </Text>
          </View>
          <View style={Styles.dataValue}>
            <Text
              style={{
                color: ColorTheme.GRAY_DARK,
                fontSize: 15,
              }}>
              {item.status_description}
            </Text>
            {!!item.user_longitude && (
              <TouchableOpacity
                style={{
                  borderRadius: 4,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                disabled={this.state.inProgress}
                // text={Geti18Name('Open in map')}
                onPress={() => this.openInMap(item)}>
                <Icon type="MC" name="map-marker" />
              </TouchableOpacity>
            )}
          </View>
        </View>
        <View
          style={{
            justifyContent: 'space-around',
            flexDirection: 'row',
            paddingTop: 10,
          }}>
          <TouchableOpacityButton
            textStyle={{
              color: this.state.inProgress
                ? ColorTheme.GRAY_DARK
                : ColorTheme.BLUE,
              fontSize: 14,
            }}
            style={[
              Styles.complaintButton,
              {
                borderColor: this.state.inProgress
                  ? ColorTheme.GRAY_DARK
                  : ColorTheme.BLUE,
              },
            ]}
            text={Geti18Name('Refresh')}
            disabled={this.state.inProgress}
            onPress={() => this.onRefresh(item)}></TouchableOpacityButton>
          <TouchableOpacityButton
            textStyle={{
              color: isComplaintUpdateDisabled
                ? ColorTheme.GRAY_DARK
                : ColorTheme.BLUE,
              fontSize: 14,
            }}
            style={[
              Styles.complaintButton,
              {
                borderColor: isComplaintUpdateDisabled
                  ? ColorTheme.GRAY_DARK
                  : ColorTheme.BLUE,
              },
            ]}
            disabled={this.state.inProgress || isComplaintUpdateDisabled}
            text={Geti18Name('Update')}
            onPress={() => this.onUpdate(item)}></TouchableOpacityButton>
          <TouchableOpacityButton
            textStyle={{color: ColorTheme.AUTH_BLUE, fontSize: 14}}
            style={[Styles.complaintButton, {borderColor: ColorTheme.AUTH_BLUE}]}
            text="History"
            onPress={() =>
              this.props.navigation.navigate('ComplaintLifecycleDetailScreen', {
                ccccomplaintid: item.ccccomplaintid,
              })
            }></TouchableOpacityButton>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyComplaints(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          alignSelf: 'center',
          width: '95%',
          marginVertical: 10,
          borderRadius: 6,
          padding: 10,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>
            {Geti18Name('Complaints_Screen.No complaints')}
          </Text>
        </View>
      </ShadowView>
    );
  }

  private renderComplaintUpdateModal(): React.ReactNode {
    let disabled = this.state.inProgress;
    return (
      <Modal
        visible={this.state.data.isComplaintUpdateModalVisible}
        callback={() => {
          this.updateStateData({
            isComplaintUpdateModalVisible: false,
          });
        }}
        style={{justifyContent: 'center', width: 300}}>
        <View
          style={{
            paddingHorizontal: 20,
            width: '100%',
            alignItems: 'center',
          }}>
          <View style={{paddingHorizontal: 20, paddingVertical: 20}}>
            <Text type="H">
              {Geti18Name('Update') + ' ' + Geti18Name('Complaint')}
            </Text>
          </View>
          <View style={{flexDirection: 'row'}}>
            <Text type="L">{'Complaint ID'}</Text>
            <Text type="L">
              : {''}
              {this.state.data.complaint?.ccccomplaintid}
            </Text>
          </View>
          <View style={{width: '90%'}}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                height: 40,
                alignItems: 'center',
                marginVertical: 5,
              }}
              onPress={() =>
                this.updateStateData({
                  complaintStatus: 'IN-PROGRESS',
                })
              }>
              <RadioButton
                selected={
                  this.state.data.complaintStatus == 'IN-PROGRESS'
                }></RadioButton>
              <Text type="L" style={{marginLeft: 10}}>
                In Progress
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                height: 40,
              }}
              onPress={() =>
                this.updateStateData({
                  complaintStatus: 'RESOLVED',
                })
              }>
              <RadioButton
                selected={
                  this.state.data.complaintStatus == 'RESOLVED'
                }></RadioButton>
              <Text type="L" style={{marginLeft: 10}}>
                Resolved
              </Text>
            </TouchableOpacity>
          </View>
          <View style={Styles.controlContainer}>
            <LabelTextInputRef
              onChangeText={description => {
                this.updateStateData({description});
              }}
              style={{textAlignVertical: 'top'}}
              value={this.state.data.description}
              label={'Description'}
              multiline={true}></LabelTextInputRef>
          </View>

          <View
            style={{
              width: '100%',
              alignItems: 'center',
              marginTop: 40,
            }}>
            <TouchableOpacity
              style={{
                backgroundColor:
                  disabled || !this.state.data.description
                    ? ColorTheme.GRAY_DARK
                    : ColorTheme.BLUE,
                borderRadius: 4,
                width: '95%',
                height: 40,
                ...BaseStyle.BaseCenterAlignment,
              }}
              disabled={disabled || !this.state.data.description?.length}
              onPress={() => this.onSave()}>
              {this.state.inProgress ? (
                <ActivityIndicator
                  color={ColorTheme.WHITE}
                  style={{
                    backgroundColor: ColorTheme.GRAY_DARK,
                  }}
                  size="large"
                />
              ) : (
                <Text type="L" style={{color: ColorTheme.WHITE}}>
                  {Geti18Name('Update')}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  private onUpdate(complaint: ComplaintEmployee) {
    this.updateStateData({
      isComplaintUpdateModalVisible: true,
      complaint,
      description: '',
      complaintStatus: 'IN-PROGRESS',
    });
  }

  private onSave() {
    const {description} = this.state.data;
    if (!description) {
      Alert.alert(Geti18Name('Note'), 'Description is required');
      return;
    }
    if (description.trim().length < 10) {
      this.updateStateData({description: ''});
      Alert.alert(
        Geti18Name('Note'),
        `Description should be more than 10 characters.`,
      );
      return;
    }
    this.setState({inProgress: true});
    let request = {
      updated_by: this.context.user.CustomerData.phoneno,
      ccccomplaintid: this.state.data.complaint?.ccccomplaintid as string,
      status_description: this.state.data.description as string,
      docketstatus: this.state.data.complaintStatus as string,
    };
    this.complaintService
      .updateComplaintStatusByEmployee(request)
      .then((response: any) => {
        // console.log('updateComplaintStatusByEmployee', response);
        if (!response.error) {
          this.getComplaintsList().then(() => {
            this.setState({inProgress: false});
            this.updateStateData({
              isComplaintUpdateModalVisible: false,
              complaint: {} as any,
            });
          });
        } else {
          Alert.alert(
            'Complaint Update Failed',
            response.message || ERROR_MESSAGE.SERVICE_ERROR,
            [
              {
                text: 'Ok',
                onPress: () => {
                  return Promise.resolve();
                },
                style: 'cancel',
              },
            ],
          );
          this.setState({inProgress: false});
          this.updateStateData({
            isComplaintUpdateModalVisible: false,
            complaint: {} as any,
          });
        }
      });
  }

  private onRefresh(item: ComplaintEmployee) {
    this.setState({inProgress: true});
    this.complaintService
      .getComplaintStatusByComplaintId(item.ccccomplaintid)
      .then((response: any) => {
        // console.log('getComplaintStatusByComplaintId', response);
        if (!response.error && response.complaint) {
          this.getComplaintsList().then(() => {
            this.setState({inProgress: false});
          });
        }
      });
  }

  private getComplaintsList(clearData = true) {
    const {officetype, Entityid} = this.props.route.params.selection || {};
    const request = {
      staff_mobileno: this.context.user?.CustomerData?.phoneno,
      officetype,
      Entityid: Entityid,
      status: this.state.data.type == 'opened' ? 0 : 1,
      pageNumber: clearData ? 0 : this.state.data.pageNo,
    };
    return this.complaintService
      .getComplaintsByEmployee(request as any)
      .then((response: any) => {
        if (response && !response.error && Array.isArray(response.ComplaintEmployee)) {
          let {complaints} = this.state.data;
          if (clearData) {
            complaints = response.ComplaintEmployee;
          } else {
            complaints?.push(...response.ComplaintEmployee);
          }
          this.updateStateData({
            complaints,
            pageNo: response.pageNo,
          });
        }
      })
      .catch(() => Promise.resolve());
  }

  private handleLoadMore = () => {
    const {pageNo, loadingMore} = this.state.data;
    if (!pageNo || pageNo == -1 || loadingMore) {
      return;
    }
    this.updateStateData({
      loadingMore: true,
    });
    this.getComplaintsList(false).then(() => {
      this.updateStateData({
        loadingMore: false,
      });
    });
  };

  private renderFooter = () => {
    if (!this.state.data.loadingMore) return null;

    return (
      <View
        style={{
          position: 'relative',
          width: '100%',
          height: 40,
          paddingVertical: 20,
          borderTopWidth: 1,
          marginTop: 10,
          marginBottom: 10,
          borderColor: ColorTheme.GRAY_LIGHT,
        }}>
        <ActivityIndicator animating size="large" />
      </View>
    );
  };

  private openInMap(item: any) {
    openGoogleMapsRoute(item.user_latitude, item.user_longitude);
  }
}
