import React from 'react';
import Pdf from 'react-native-pdf';
import {Styles} from './PDFViewScreenStyle';
import {GetStackOptions} from '../../../navigation/NavigationUtilityFunctions';
import {Alert, Linking} from 'react-native';
import I18n from 'i18n-js';
import {DataService} from '../../../business/api/DataService';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {Text, TouchableOpacity, View} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  url?: string;
}

export class PDFViewScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  private url: string;
  private urlType: string;
  static navigationOptions = ({navigation, route}: any) => ({
    ...GetStackOptions(navigation, route, true, route.params.name),
    headerRight: () => (
      <View style={{flexDirection: 'row', alignItems: 'center'}}>
        <TouchableOpacity
          onPress={() => {
            Linking.openURL(route.params?.url);
          }}>
          <Text style={{color: ColorTheme.WHITE, paddingRight: 15}} type="L">
            {Geti18Name('Save')}
          </Text>
        </TouchableOpacity>
      </View>
    ),
  });
  constructor(props: any) {
    super(props, {url: props.route.params?.url});
    this.url = this.props.route.params?.url;
    this.urlType = this.props.route.params?.urlType;
    this.dataService = new DataService();
  }

  // protected loadDataOnMount(): Promise<any> {
  //     return this.url ? Promise.resolve() : this.getWebURL();
  // }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        {this.state.data.url && this.renderWeb()}
      </View>
    );
  }

  protected setupDataOnMount(): void {
    super.setupDataOnMount();
    this.setState({inProgress: true});
  }

  private renderWeb(): React.ReactNode {
    // console.log(this.state.data.url);
    // return <WebView source={{ uri: this.state.data.url as any }} />;

    return (
      <View style={{flex: 1}}>
        <Pdf
          style={{flex: 1}}
          source={{
            uri: this.state.data.url,
          }}
          trustAllCerts={false}
          onLoadComplete={() => {
            this.setState({inProgress: false});
          }}
          onError={(error: object) => {
            // console.log(error);
          }}
        />
        {this.state.inProgress && this.renderLoading()}
      </View>
    );
  }

  private getWebURL() {
    return this.dataService.getWebURL(this.urlType).then((response: any) => {
      // console.log('getWebURL', response)
      this.updateStateData({url: response.url});
    });
  }
}
