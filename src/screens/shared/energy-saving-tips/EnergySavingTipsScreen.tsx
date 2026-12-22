import React from 'react';
import {ScrollView} from 'react-native';
import {DataService} from '../../../business/api/DataService';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import Layout from '../../../core/constants/Layout';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import FlatListSlider from '../../../core/theme/FlatListSlider';
import {Styles} from './EnergySavingTipsScreenStyle';
interface screenDataModel extends ScreenDataModel {
  images: Array<{image: string}>;
}
export class EnergySavingTipsScreen extends BaseScreenComponentOnMount<screenDataModel> {
  data: any;
  private dataService: DataService;

  constructor(props: any) {
    super(props, {images: []});
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getEnergySavingTipsImages();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView style={Styles.container}>
        <FlatListSlider
          data={this.state.data.images}
          timer={5000}
          imageKey={'url'}
          local={false}
          width={Layout.window.width}
          height={Layout.window.height - 55}
          separator={0}
          loop={true}
          autoscroll={true}
          currentIndexCallback={(index: any) => {
            //  console.log('Index', index)
          }}
          onPress={() => {}}
          indicator
          animation
          indicatorContainerStyle={{
            position: 'absolute',
            bottom: 10,
          }}
        />
      </ScrollView>
    );
  }

  private getEnergySavingTipsImages() {
    return this.dataService
      .getWebURL('GetEnergySavingTipsImages')
      .then((response: any) => {
        // console.log('GetEnergySavingTipsImages', response);
        this.updateStateData({images: response.urls});
        return Promise.resolve();
      });
  }
}
