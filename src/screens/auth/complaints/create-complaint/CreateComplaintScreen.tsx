import React from 'react';
import Geolocation from '@react-native-community/geolocation';
import MapView, {Marker, PROVIDER_GOOGLE} from 'react-native-maps';

import {Styles} from './CreateComplaintScreenStyle';
import UserContext from '../../../../context/UserContext';
import {Alert, Platform, ScrollView} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ComplaintService} from '../../../../business/api/ComplaintService';
import {PartBService} from '../../../../business/api/PartBService';
import {
  CheckBox,
  Icon,
  Picker,
  ShadowView,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {ColorTheme} from '../../../../core/theme/Colors';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../i18n/i18n';
import {LocationSourceType} from '../../../../core/models/PartBModels';
import {
  calculateDistanceMeters,
  isInsideMescomArea,
  requestLocationPermission,
} from '../../../../core/utility/Utilities';

const DEFAULT_MANGALORE_REGION = {
  latitude: 12.9141,
  longitude: 74.856,
  latitudeDelta: 0.015,
  longitudeDelta: 0.015,
};

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  categoryId?: number;
  subCategoryId?: number;
  description?: string;
  receiveCallBack?: boolean;
  captureMyLocation?: boolean;
  complaintImage?: string;
  bulkLatitude?: number | null;
  bulkLongitude?: number | null;
  pinLatitude?: number | null;
  pinLongitude?: number | null;
  deviceLatitude?: number | null;
  deviceLongitude?: number | null;
  accuracyMeters?: number | null;
  locationSource?: LocationSourceType;
  manualAddressMode?: boolean;
  manualAddress?: string;
}

export class CreateComplaintScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private complaintService: ComplaintService;
  private partBService: PartBService;
  private mapRef: any;
  private categoryItems: Array<{
    complaincat_name: string;
    complaintcat_desc: string;
    complaintcat_api_value: string;
    complaintcat_id: number;
  }>;
  private subcategoryItems: Array<{
    complaintsubcat_id: number;
    complaintsubcat_name: string;
  }>;

  constructor(props: any) {
    super(props, {
      accountId: '',
      description: '',
      bulkLatitude: null,
      bulkLongitude: null,
      pinLatitude: DEFAULT_MANGALORE_REGION.latitude,
      pinLongitude: DEFAULT_MANGALORE_REGION.longitude,
      locationSource: 'ADDRESS_ONLY',
      manualAddressMode: false,
      manualAddress: '',
    });
    this.categoryItems = [];
    this.subcategoryItems = [];
    this.complaintService = new ComplaintService();
    this.partBService = new PartBService();
  }

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected loadDataOnMount(): Promise<any> {
    const {defaultAccountNumber} = this.context.user || {};
    return Promise.all([
      this.getCategory(),
      this.loadStoredConsumerGps(defaultAccountNumber),
    ]);
  }

  private loadStoredConsumerGps(accountId?: string): Promise<void> {
    if (!accountId) {
      return Promise.resolve();
    }
    return this.partBService
      .getConsumerGPS(accountId)
      .then((res: any) => {
        const gps = res?.gps;
        if (gps && gps.latitude && gps.longitude) {
          const lat = Number(gps.latitude);
          const lng = Number(gps.longitude);
          this.updateStateData({
            bulkLatitude: lat,
            bulkLongitude: lng,
            pinLatitude: lat,
            pinLongitude: lng,
            locationSource: 'BULK_MASTER_DATA',
          });
          this.animateMapTo(lat, lng);
        }
      })
      .catch(() => {});
  }

  private animateMapTo(latitude: number, longitude: number) {
    if (this.mapRef && this.mapRef.animateToRegion) {
      this.mapRef.animateToRegion(
        {
          latitude,
          longitude,
          latitudeDelta: 0.008,
          longitudeDelta: 0.008,
        },
        600,
      );
    }
  }

  private onUseCurrentGps = async () => {
    const granted = await requestLocationPermission();
    if (!granted) {
      this.updateStateData({manualAddressMode: true});
      Alert.alert(
        Geti18Name('Note'),
        'Location permission denied. You can drag the pin on the map or enter your address manually.',
      );
      return;
    }
    this.getLocation().then(value => {
      if (value.isLocated && value.position?.coords) {
        const {latitude, longitude, accuracy} = value.position.coords;
        const {bulkLatitude, bulkLongitude} = this.state.data;
        if (!isInsideMescomArea(latitude, longitude)) {
          Alert.alert(
            Geti18Name('Note'),
            'Device location appears outside MESCOM service area. Please drag the pin on the map to your premises.',
          );
        } else if (bulkLatitude && bulkLongitude) {
          const dist = calculateDistanceMeters(
            latitude,
            longitude,
            Number(bulkLatitude),
            Number(bulkLongitude),
          );
          if (dist > 100) {
            Alert.alert(
              Geti18Name('Note'),
              `Your current device GPS is ${dist}m from the stored premises location. Please confirm the red pin points to the affected site.`,
            );
          }
        }
        this.updateStateData({
          deviceLatitude: latitude,
          deviceLongitude: longitude,
          pinLatitude: latitude,
          pinLongitude: longitude,
          accuracyMeters: accuracy ? Math.round(accuracy) : null,
          locationSource:
            accuracy && accuracy > 100 ? 'CONSUMER_MAP_PIN' : 'DEVICE_GPS',
          captureMyLocation: true,
        });
        this.animateMapTo(latitude, longitude);
        if (accuracy && accuracy > 100) {
          Alert.alert(
            Geti18Name('Note'),
            `GPS accuracy is low (±${Math.round(accuracy)}m). Please drag the pin to adjust your exact premises location.`,
          );
        }
      } else {
        this.updateStateData({manualAddressMode: true});
      }
    });
  };

  private onMapPinMove(latitude: number, longitude: number) {
    this.updateStateData({
      pinLatitude: Number(latitude.toFixed(6)),
      pinLongitude: Number(longitude.toFixed(6)),
      locationSource: 'CONSUMER_MAP_PIN',
    });
  }

  protected renderScreen(): React.ReactNode {
    const {defaultAccountNumber} = this.context.user || {};
    const {
      pinLatitude,
      pinLongitude,
      bulkLatitude,
      bulkLongitude,
      accuracyMeters,
      locationSource,
      manualAddressMode,
    } = this.state.data;
    const hasCoords = Boolean(pinLatitude && pinLongitude);
    const inArea =
      hasCoords &&
      isInsideMescomArea(Number(pinLatitude), Number(pinLongitude));

    return (
      <ScrollView>
        <View style={Styles.container}>
          <View
            style={[
              Styles.controlContainer,
              {
                marginTop: 10,
                flexDirection: 'row',
                alignItems: 'center',
              },
            ]}>
            <Text type="L">{Geti18Name('Account ID')} : </Text>
            <Text type="T">{defaultAccountNumber}</Text>
          </View>
          <View style={Styles.controlContainer}>
            <Picker
              labelText={Geti18Name('Category')}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.categoryId}
              options={this.categoryItems}
              labelKey={'complaintcat_desc'}
              valueKey={'complaintcat_id'}
              onValueChange={(categoryId: any) => {
                this.onCategoryChange(categoryId);
              }}
            />
          </View>
          <View style={Styles.controlContainer}>
            <View style={{width: '100%', marginTop: 5}}>
              <Picker
                labelText={Geti18Name('Subcategory')}
                enabled={!this.state.inProgress}
                selectedValue={this.state.data.subCategoryId}
                options={this.subcategoryItems}
                labelKey={'complaintsubcat_name'}
                valueKey={'complaintsubcat_id'}
                onValueChange={(category: any) => {
                  this.updateStateData({
                    subCategoryId: category as any,
                  });
                }}
              />
            </View>
          </View>

          {/* Embedded Google Map Pane (SR-GPS-010, SR-GPS-011, SR-GPS-013, SR-GPS-014) */}
          <ShadowView
            style={{
              width: '90%',
              marginTop: 8,
              marginBottom: 8,
              padding: 8,
              borderRadius: 8,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: 6,
              }}>
              <Text type="B" style={{color: ColorTheme.BLUE, fontSize: 13}}>
                Complaint Location (Google Maps)
              </Text>
              <Text
                style={{
                  fontSize: 11,
                  color: inArea ? ColorTheme.GREEN : ColorTheme.ORANGE,
                }}>
                {accuracyMeters ? `±${accuracyMeters}m · ` : ''}
                {inArea ? 'MESCOM Area ✓' : 'Verify Pin'}
              </Text>
            </View>

            <View
              style={{
                height: 190,
                width: '100%',
                borderRadius: 6,
                overflow: 'hidden',
                borderWidth: 1,
                borderColor: ColorTheme.GRAY_LIGHT,
              }}>
              <MapView
                ref={ref => (this.mapRef = ref)}
                provider={
                  Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined
                }
                style={{flex: 1}}
                initialRegion={{
                  latitude: Number(
                    pinLatitude || DEFAULT_MANGALORE_REGION.latitude,
                  ),
                  longitude: Number(
                    pinLongitude || DEFAULT_MANGALORE_REGION.longitude,
                  ),
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                }}
                onPress={e => {
                  const coord = e.nativeEvent?.coordinate;
                  if (coord) {
                    this.onMapPinMove(coord.latitude, coord.longitude);
                  }
                }}>
                {!!bulkLatitude && !!bulkLongitude && (
                  <Marker
                    coordinate={{
                      latitude: Number(bulkLatitude),
                      longitude: Number(bulkLongitude),
                    }}
                    pinColor={ColorTheme.AUTH_BLUE}
                    title={Geti18Name('PartB.StoredBulkGps')}
                  />
                )}
                {hasCoords && (
                  <Marker
                    draggable
                    coordinate={{
                      latitude: Number(pinLatitude),
                      longitude: Number(pinLongitude),
                    }}
                    pinColor={ColorTheme.RED}
                    title={Geti18Name('PartB.AdjustedMapPin')}
                    description={Geti18Name('PartB.DragPinToAdjust')}
                    onDragEnd={e => {
                      const coord = e.nativeEvent?.coordinate;
                      if (coord) {
                        this.onMapPinMove(coord.latitude, coord.longitude);
                      }
                    }}
                  />
                )}
              </MapView>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: 6,
              }}>
              <TouchableOpacity
                onPress={this.onUseCurrentGps}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: ColorTheme.BLUE,
                  borderRadius: 6,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                }}>
                <Icon
                  type="MaterialIcons"
                  name="my-location"
                  size={16}
                  color={ColorTheme.BLUE}
                />
                <Text
                  style={{
                    color: ColorTheme.BLUE,
                    fontSize: 12,
                    marginLeft: 4,
                  }}>
                  {Geti18Name('PartB.UseCurrentGps')}
                </Text>
              </TouchableOpacity>
              <View style={{alignItems: 'flex-end'}}>
                <Text style={{fontSize: 11, color: ColorTheme.BLACK}}>
                  {Number(pinLatitude).toFixed(5)},{' '}
                  {Number(pinLongitude).toFixed(5)}
                </Text>
                <Text style={{fontSize: 10, color: ColorTheme.GRAY_DARK}}>
                  Source: {locationSource}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              onPress={() =>
                this.updateStateData({manualAddressMode: !manualAddressMode})
              }
              style={{marginTop: 6}}>
              <Text
                style={{
                  fontSize: 12,
                  color: ColorTheme.AUTH_BLUE,
                  textDecorationLine: 'underline',
                }}>
                {Geti18Name('PartB.EnterManualAddress')}
              </Text>
            </TouchableOpacity>
          </ShadowView>

          {manualAddressMode && (
            <View style={[Styles.controlContainer, {marginBottom: 8}]}>
              <LabelTextInputRef
                onChangeText={manualAddress => {
                  this.updateStateData({manualAddress});
                }}
                value={this.state.data.manualAddress}
                label="Address / Landmark (Fallback)"
                multiline={true}
              />
            </View>
          )}

          <View style={[Styles.controlContainer, {marginBottom: 10}]}>
            <LabelTextInputRef
              onChangeText={description => {
                this.updateStateData({description});
              }}
              regex={/[^\s]/}
              style={{textAlignVertical: 'top', minHeight: 80}}
              value={this.state.data.description}
              label={Geti18Name('Complaints_Screen.Description')}
              multiline={true}
            />
          </View>
          <View style={Styles.checkboxContainer}>
            <TouchableOpacity
              onPress={() => {
                this.updateStateData({
                  receiveCallBack: !this.state.data.receiveCallBack,
                });
              }}>
              <View style={{flexDirection: 'row', marginTop: 5}}>
                <CheckBox
                  selected={this.state.data.receiveCallBack as boolean}
                  onPress={() => {
                    this.updateStateData({
                      receiveCallBack: !this.state.data.receiveCallBack,
                    });
                  }}
                />
                <Text type="B" style={{marginLeft: 5}}>
                  {Geti18Name('Register_Complaint_Screen.Receive call back')}
                </Text>
              </View>
              <Text style={{marginLeft: 25}}>
                Select this only if you need call back over phone
              </Text>
            </TouchableOpacity>
          </View>
          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              disabled={this.state.inProgress}
              inProgress={this.state.inProgress}
              text={Geti18Name('Submit')}
              onPress={() => this.onSubmit()}
            />
          </View>
        </View>
      </ScrollView>
    );
  }

  onCategoryChange(categoryId: React.ReactText) {
    this.getSubCategory(Number(categoryId)).then(() => {});
  }

  private onSubmit() {
    const {defaultAccountNumber, CustomerData, myData, sectionName} =
      this.context.user;
    const {
      categoryId,
      subCategoryId,
      description,
      pinLatitude,
      pinLongitude,
      deviceLatitude,
      deviceLongitude,
      accuracyMeters,
      locationSource,
      manualAddress,
      manualAddressMode,
    } = this.state.data;

    if (!categoryId) {
      Alert.alert(Geti18Name('Note'), `Category can't be empty.`);
      return;
    }
    if (!subCategoryId) {
      Alert.alert(Geti18Name('Note'), `Subcategory can't be empty.`);
      return;
    }
    if (!description) {
      Alert.alert(Geti18Name('Note'), `Complaint description can't be empty.`);
      return;
    }

    const catDetails = this.categoryItems.find(
      item => item.complaintcat_id == categoryId,
    );

    const request = {
      accountId: defaultAccountNumber,
      mobileNumber: CustomerData.phoneno,
      categoryId: catDetails?.complaintcat_id as number,
      subCategoryId: subCategoryId,
      description: description as string,
      latitude:
        !manualAddressMode && pinLatitude ? pinLatitude.toString() : '',
      longitude:
        !manualAddressMode && pinLongitude ? pinLongitude.toString() : '',
      consumerName: myData?.name || '',
      RRNumber: myData?.rrnumber || '',
      consumerAddress: manualAddress || myData?.premiseinfo || '',
      subdivisionCode: sectionName?.pgrs_code || '',
      sectionCode: sectionName?.section_name || '',
      isrequiredcallback: this.state.data.receiveCallBack ? 1 : 0,
      location_source: manualAddressMode ? 'ADDRESS_ONLY' : locationSource,
      accuracy_meters: accuracyMeters || undefined,
      device_latitude: deviceLatitude || undefined,
      device_longitude: deviceLongitude || undefined,
      manual_address: manualAddress || myData?.premiseinfo || '',
      channel: 'CONSUMER_APP',
      registered_by: CustomerData?.phoneno?.toString() || '',
    };

    this.setState({inProgress: true});
    this.createComplaint(request);
  }

  private getCategory() {
    return this.complaintService
      .getComplaintCategories()
      .then((response: any) => {
        if (response && response.compcategory && response.compcategory.length) {
          this.categoryItems = response.compcategory as any;
          return this.getSubCategory(
            this.categoryItems[0].complaintcat_id as number,
          );
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
      });
  }

  private getSubCategory(categoryId: number) {
    this.setState({inProgress: true});
    return this.complaintService
      .getComplaintSubCategories(categoryId)
      .then((subCategoryResponse: any) => {
        if (
          subCategoryResponse &&
          subCategoryResponse.compsubcategory &&
          subCategoryResponse.compsubcategory.length
        ) {
          this.subcategoryItems = subCategoryResponse.compsubcategory as any;
          this.updateStateData({
            categoryId,
            subCategoryId: this.subcategoryItems[0].complaintsubcat_id,
          });
        } else {
          this.subcategoryItems = [];
          this.updateStateData({categoryId, subCategoryId: undefined});
        }
        this.setState({inProgress: false});
      })
      .catch(() => {
        this.setState({inProgress: false});
      });
  }

  private getLocation(): Promise<{
    isLocated: boolean;
    position?: any;
  }> {
    return new Promise(resolve => {
      let resolved = false;
      const done = (val: {isLocated: boolean; position?: any}) => {
        if (!resolved) {
          resolved = true;
          resolve(val);
        }
      };
      const showLocationError = (error: any) => {
        Alert.alert(
          'Location access failed',
          (error?.message || ERROR_MESSAGE.LOCATION_ERROR) +
            ' You can drag the pin on the map or enter your address manually.',
          [
            {
              text: 'Enter Manually',
              onPress: () => done({isLocated: false}),
            },
          ],
          {cancelable: true, onDismiss: () => done({isLocated: false})},
        );
      };

      Geolocation.getCurrentPosition(
        (position: any) => {
          done({isLocated: true, position});
        },
        () => {
          // Fallback to network/Wi-Fi location when high-accuracy GPS times out indoors
          Geolocation.getCurrentPosition(
            (position: any) => {
              done({isLocated: true, position});
            },
            (fallbackError: any) => {
              showLocationError(fallbackError);
            },
            {enableHighAccuracy: false, timeout: 10000, maximumAge: 60000},
          );
        },
        {enableHighAccuracy: true, timeout: 10000, maximumAge: 5000},
      );
    });
  }

  private createComplaint(request: any) {
    this.complaintService
      .createComplain(request)
      .then((response: any) => {
        this.setState({inProgress: false});
        if (!response || response.error) {
          Alert.alert(
            'Create Complaint Failed',
            response?.message || ERROR_MESSAGE.CREATE_COMPLAINT_FAILURE,
            [
              {
                text: 'CANCEL',
                onPress: () => {
                  this.props.navigation.goBack();
                },
                style: 'cancel',
              },
              {
                text: 'TRY',
                onPress: () => {},
              },
            ],
          );
        } else {
          Alert.alert(
            'Create Complaint Successful',
            response?.message || 'Complaint registered successfully',
            [
              {
                text: 'OK',
                onPress: () => {
                  const user = {
                    ...this.context.user,
                    updateHomeScreen: true,
                  };
                  this.context.setUser(user);
                  this.setToken(user);
                  this.props.navigation.goBack();
                },
                style: 'cancel',
              },
            ],
          );
        }
      })
      .catch(() => {
        this.setState({inProgress: false});
        Alert.alert(
          'Create Complaint Failed',
          ERROR_MESSAGE.CREATE_COMPLAINT_FAILURE,
        );
      });
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }
}
