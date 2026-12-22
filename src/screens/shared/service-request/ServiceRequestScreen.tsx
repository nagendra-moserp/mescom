import React from 'react';

import {Styles} from './ServiceRequestScreenStyle';
import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Linking, ScrollView} from 'react-native';
import {
  Picker,
  Text,
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import {Contact} from '../../../core/constants/AppConstants';
import {ServiceRequestService} from '../../../business/api/ServiceRequestService';
import {ColorTheme} from '../../../core/theme/Colors';
import {Geti18Name} from '../../../i18n/i18n';

interface Schemes {
  id: number;
  isactive: boolean;
  name: string;
  url: string;
}

interface screenDataModel extends ScreenDataModel {
  serviceCategory?: string;
  serviceCategories?: Array<Schemes>;
  services?: Array<Schemes>;
}
export class ServiceRequestScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private serviceRequestService: ServiceRequestService;

  constructor(props: any) {
    super(props, {});
    this.serviceRequestService = new ServiceRequestService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getServiceCategories();
  }

  protected renderScreen(): React.ReactNode {
    const {services} = this.state.data;

    return (
      <ScrollView>
        <View style={Styles.container}>
          <View style={Styles.controlContainer}>
            <Picker
              labelText={Geti18Name('Service Category')}
              enabled={!this.state.inProgress}
              addEmptyOption={false}
              selectedValue={this.state.data.serviceCategory}
              options={this.state.data.serviceCategories as []}
              valueKey="id"
              labelKey="name"
              onValueChange={(serviceCategory: any) => {
                this.updateStateData({
                  serviceCategory,
                });

                this.getServices(serviceCategory);
              }}>
              {' '}
            </Picker>
          </View>
        </View>
        <View style={{paddingHorizontal: 20, marginTop: 10}}>
          <Text
            type="L"
            style={{
              color: ColorTheme.BLUE,
              paddingHorizontal: 10,
            }}>
            {Geti18Name('Services')}
          </Text>
          {services &&
            services.map((item, index) => (
              <View
                key={index}
                style={{
                  marginTop: 5,
                }}>
                {this.renderServices(item, index)}
              </View>
            ))}
          {!services ||
            (!services.length && (
              <View style={Styles.emptyConatiner}>
                <Text type="L">No services</Text>
              </View>
            ))}
        </View>
      </ScrollView>
    );
  }

  private renderServices(scheme: Schemes, index: number) {
    return (
      <View style={Styles.schemeContainer}>
        <TouchableOpacity onPress={() => this.onSelect(scheme)}>
          <View>
            <Text type="L" style={{color: ColorTheme.WHITE}}>
              {scheme.name}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  private onSelect(schemes: Schemes) {
    {
      this.navigateTo('Shared', {
        screen: 'WebScreen',
        params: schemes,
      });
    }
  }

  private getServiceCategories() {
    return this.serviceRequestService
      .getServiceCategories()
      .then((response: any) => {
        // console.log('getServiceCategories', response);
        if (response && !response.error) {
          this.updateStateData({
            serviceCategories: response.servicecategory,
          });
          this.updateStateData({
            serviceCategory: response.servicecategory[0].id,
          });
          return this.getServices(response.servicecategory[0].id);
        }
      });
  }

  private getServices(category: string) {
    this.setState({inProgress: true});
    return this.serviceRequestService
      .getServices(category)
      .then((response: any) => {
        // console.log('getServices', response);
        if (response && !response.error) {
          this.updateStateData({services: response.servicedetails});
        }
        this.setState({inProgress: false});
      });
  }
}
