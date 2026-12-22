import React from 'react';
import {Alert, Image, Linking, Platform} from 'react-native';

import UserContext from '../../../context/UserContext';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {
  Icon,
  Picker,
  ShadowView,
  TouchableOpacity,
  View,
} from '../../../core/theme/Themed';
import {Styles} from './MESCOMOfficeScreenStyle';
import {Geti18Name} from '../../../i18n/i18n';
import {ColorTheme} from '../../../core/theme/Colors';
import {DataService} from '../../../business/api/DataService';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {AppImages} from '../../../assets/images/AppImages';
import MapView, {Marker} from 'react-native-maps';

interface screenDataModel extends ScreenDataModel {
  category?: string;
  subcategory?: string;
  entityList?: Array<any>;
  entityTypes?: Array<any>;
  entity?: any;
  showOpenInMap?: boolean;
}

export class MESCOMOfficeScreen extends BaseScreenComponentOnMount<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  mapView: any;
  private dataService: DataService;

  constructor(props: any) {
    super(props, {category: '', subcategory: '', entityList: []});
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    this.getEntities();
    return Promise.resolve();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <View style={Styles.controlContainer}>
          <Picker
            // labelText={"Office Type"}
            labelText={Geti18Name('MESCOM_Offices_Screen.Office Type')}
            enabled={!this.state.inProgress}
            addEmptyOption={false}
            selectedValue={this.state.data.category}
            options={this.state.data.entityTypes as []}
            valueKey="entitytype_id"
            labelKey="entitytype_name"
            onValueChange={(category: any) => {
              this.updateStateData({
                category: category,
              });
              if (category == 0) {
                this.updateStateData({entityList: []});
              } else {
                this.getEntityList(category);
              }
            }}></Picker>
        </View>
        <View style={Styles.controlContainer}>
          <Picker
            labelText={Geti18Name('MESCOM_Offices_Screen.Office')}
            enabled={!this.state.inProgress}
            addEmptyOption={false}
            selectedValue={this.state.data.subcategory}
            options={this.state.data.entityList as any[]}
            valueKey="entity_id"
            labelKey="entity_name"
            onValueChange={(subcategory: any) => {
              this.getEntity(subcategory as string);
            }}></Picker>
        </View>
        <ShadowView
          style={{
            flex: 1,
            marginTop: 10,
            justifyContent: 'center',
            alignItems: 'center',
            width: '85%',
            borderRadius: 6,
            // backgroundColor: 'red',
          }}>
          <MapView
            style={{
              flex: 1,
              width: '100%',
              minHeight: 300,
            }}
            initialRegion={{
              latitude: Number(this.state.data.entity?.latitude) || 12.9141,
              longitude: Number(this.state.data.entity?.longitude) || 74.856,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
            onMapReady={() => this.goToLocation(this.state.data.entity)}
            ref={ref => (this.mapView = ref)}
            // onTouchStart={() =>
            //     this.updateStateData({
            //         showOpenInMap: false,
            //     })
            // }
          >
            {this.state.data.entity &&
              !!this.state.data.entity.latitude &&
              !!this.state.data.entity.longitude && (
                <Marker
                  coordinate={{
                    latitude: Number(this.state.data.entity.latitude),
                    longitude: Number(this.state.data.entity.longitude),
                  }}
                  title={this.state.data.entity.entity_name}
                  children={
                    <React.Fragment>
                      <Image source={AppImages.marker} />
                      {
                        this.state.data.showOpenInMap
                        // <TouchableOpacity
                        //     style={{
                        //         backgroundColor:
                        //             ColorTheme.WHITE,
                        //         borderRadius: 6,
                        //         elevation: 5,
                        //         // position: 'absolute',
                        //         top: 0,
                        //         left: 0,
                        //         padding: 10,

                        //         // width: 100,
                        //         // height: 80,
                        //         // justifyContent: 'center',
                        //     }}
                        //     onPress={() =>
                        //         this.onOpenInMap()
                        //     }
                        //     onMagicTap={() =>
                        //         this.onOpenInMap()
                        //     }
                        // >
                        //     {/* <Text>Open in map</Text> */}
                        //     <Icon
                        //         type={'MaterialIcons'}
                        //         name="open-in-new"
                        //         color={
                        //             ColorTheme.GRAY_DARK
                        //         }
                        //     />
                        // </TouchableOpacity>
                      }
                    </React.Fragment>
                  }
                  onPress={() => {
                    this.updateStateData({
                      showOpenInMap: true,
                    });
                  }}
                />
              )}
          </MapView>

          <View style={{position: 'absolute', bottom: 0, right: 0}}>
            <TouchableOpacity
              style={{
                backgroundColor: ColorTheme.WHITE,
                borderRadius: 6,
                elevation: 5,
                // position: 'absolute',

                padding: 5,

                // width: 100,
                // height: 80,
                // justifyContent: 'center',
                flexDirection: 'row',
                alignItems: 'center',
              }}
              onPress={() => this.onOpenInMap()}>
              {/* <Text>Open in map</Text> */}
              <Icon
                type={'MaterialIcons'}
                name="open-in-new"
                color={ColorTheme.GRAY_DARK}
              />
            </TouchableOpacity>
          </View>
        </ShadowView>
      </View>
    );
  }

  private goToLocation(region?: any): void {
    if (!region || !region.latitude) {
      return;
    }
    region = {
      latitude: Number(region.latitude),
      longitude: Number(region.longitude),
    };
    region['latitudeDelta'] = 0.04864195044303443;
    region['longitudeDelta'] = 0.040142817690068;
    this.mapView.animateToRegion(region, 2000);
  }

  private getEntities() {
    return this.dataService.getEntities().then((response: any) => {
      // console.log('getEntities', response);
      if (response && !response.error) {
        this.updateStateData({entityTypes: response.entitytype});
        let category = response.entitytype[0].entitytype_id;
        if (this.props.route.params?.mySubDivision) {
          category = 5;
        }
        this.updateStateData({
          category,
        });
        return this.getEntityList(category);
      }
    });
  }

  private getEntityList(category: string) {
    this.setState({inProgress: true});
    return this.dataService.getEntityList(category).then((response: any) => {
      // console.log('getEntityList', response);
      if (response && !response.error) {
        this.updateStateData({entityList: response.entityList});
        if (response.entityList[0]) {
          let subcategory = response.entityList[0].entity_id;
          if (this.props.route.params?.mySubDivision) {
            // console.log(this.context.user);
            subcategory = this.context.user.sectionName.sdo_entity_id;
          }
          this.updateStateData({
            subcategory,
          });
          this.getEntity(subcategory);
        }
      }
      this.setState({inProgress: false});
    });
  }

  private getEntity(entity_id: string) {
    const entity = this.state.data.entityList?.find(
      item => item.entity_id == entity_id,
    );
    if (!entity_id || !entity || !entity.latitude || !entity.longitude) {
      Alert.alert(
        Geti18Name('Note'),
        'No result. Please choose valid categories and subcategories',
      );

      // return;
    }
    this.updateStateData({entity, subcategory: entity_id});
    this.goToLocation({
      latitude: entity.latitude,
      longitude: entity.longitude,
    });
  }

  private onOpenInMap(): void {
    const scheme = Platform.select({
      ios: 'maps:0,0?q=',
      android: 'geo:0,0?q=',
    });
    const latLng = `${this.state.data.entity.latitude},${this.state.data.entity.longitude}`;
    const label = this.state.data.entity.entity_name;
    const url = Platform.select({
      ios: `${scheme}${label}@${latLng}`,
      android: `${scheme}${latLng}(${label})`,
    });

    Linking.openURL(url as any);
  }
}
