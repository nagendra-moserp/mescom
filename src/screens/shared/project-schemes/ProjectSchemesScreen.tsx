import React from 'react';
import {Styles} from './ProjectSchemesScreenStyle';
import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ProjectSchemesService} from '../../../business/api/ProjectSchemesService';
import {ScrollView} from 'react-native';
import {Text, TouchableOpacity, View} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {Geti18Name} from '../../../i18n/i18n';

interface Schemes {
  id: number;
  isactive: boolean;
  name: string;
  url: string;
}
interface screenDataModel extends ScreenDataModel {
  name?: string;
  type?: string;
  schemes?: Array<Schemes>;
}
export class ProjectSchemesScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private projectSchemesService: ProjectSchemesService;

  constructor(props: any) {
    const {type, name} = props.route.params;

    super(props, {type, name});
    this.projectSchemesService = new ProjectSchemesService();
  }
  static contextType = UserContext;

  protected loadDataOnMount(): Promise<any> {
    return this.getCategory();
  }

  protected renderScreen(): React.ReactNode {
    const {schemes} = this.state.data;

    return (
      <ScrollView>
        {schemes &&
          schemes.map((item, index) => (
            <View
              key={index}
              style={{
                marginTop: 5,
              }}>
              {this.renderSchemes(item, index)}
            </View>
          ))}
        {!schemes ||
          (!schemes.length && (
            <View style={Styles.emptyConatiner}>
              <Text type="L">
                {Geti18Name('Currently No ' + this.state.data.name)}
              </Text>
            </View>
          ))}
      </ScrollView>
    );
  }

  private renderSchemes(scheme: Schemes, index: number) {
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

  private getCategory() {
    return this.projectSchemesService
      .getProjectSchemesInfo(this.state.data.type as string)
      .then((response: any) => {
        // console.log('getProjectSchemesInfo', response);
        if (response) {
          this.updateStateData({
            schemes: response.data,
          });
        }
      });
  }
}
