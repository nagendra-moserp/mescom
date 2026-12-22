import React from 'react';
import WebView from 'react-native-webview';

import {Styles} from './WebScreenStyle';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {DataService} from '../../../business/api/DataService';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ActivityIndicator, View} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';

interface screenDataModel extends ScreenDataModel {
  url?: string;
}

export class WebScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  private url: string;
  private urlType: string;
  constructor(props: any) {
    super(props, {url: props.route.params?.url});
    this.url = this.props.route.params?.url;
    this.urlType = this.props.route.params?.urlType;
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.url ? Promise.resolve() : this.getWebURL();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        {this.state.data.url && this.renderWeb()}
      </View>
    );
  }

  private renderWeb(): React.ReactNode {
    // console.log(this.state.data.url)

    return (
      <>
        {this.state.inProgress && (
          <ActivityIndicator
            color={ColorTheme.BLUE}
            size="large"
            style={{flex: 1}}
          />
        )}
        <WebView
          source={{uri: this.state.data.url as any}}
          renderLoading={() => {
            return (
              <ActivityIndicator
                color={ColorTheme.BLUE}
                size="large"
                style={{flex: 1}}
              />
            );
          }}
        />
      </>
    );
  }

  private getWebURL() {
    return this.dataService.getWebURL(this.urlType).then((response: any) => {
      // console.log('getWebURL', response)
      this.updateStateData({url: response.url});
    });
  }
}
