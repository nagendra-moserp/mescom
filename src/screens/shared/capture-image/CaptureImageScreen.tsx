import React from 'react';

import {Styles} from './CaptureImageScreenStyle';
import {Alert, Image} from 'react-native';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';

const setImageSelectionType = {
  GALLERY: 'GALLERY',
  CAMERA: 'CAMERA',
};
interface screenDataModel extends ScreenDataModel {
  cameraType?: any;
  base64?: any;
  imageSelectionType?: 'GALLERY' | 'CAMERA';
}
export class CaptureImageScreen extends BaseScreenComponentOnMount<screenDataModel> {
  camera: any;
  constructor(props: any) {
    super(props, {cameraType: 'Camera.Constants.Type.back'});
  }

  //   protected loadDataOnMount(): Promise<any> {
  //   return Camera.requestPermissionsAsync().then((response) => {
  //       // console.log('requestPermissionsAsync', response);
  //       if (!response.granted) {
  //           this.props.navigation.goBack();
  //           return;
  //       } else {
  //           return this.setImageSelectionType();
  //       }
  //   });

  //   }

  protected setupDataOnMount(): void {
    this.setImageSelectionType();
    super.setupDataOnMount();
  }

  protected renderScreen(): React.ReactNode {
    return this.getImage() as any;
  }

  private onCapture() {
    if (this.camera) {
      this.camera.takePictureAsync({base64: true}).then((response: any) => {
        // console.log('taken', response);
        // ImageManipulator.manipulateAsync(response.uri, undefined, {
        //     compress: 0.5,
        //     format: ImageManipulator.SaveFormat.PNG,
        //     base64: true,
        // }).then((manipulated) => {
        //     console.log('manipulated', manipulated);

        //     this.setState({ inProgress: false });
        //     this.updateStateData({ base64: manipulated.base64 });
        // });

        this.setState({inProgress: false});
        this.updateStateData({base64: response.base64});
      });
    }
  }

  private setImageSelectionType() {
    return Alert.alert('Select Image', 'Would you like choose from ?', [
      {
        text: 'CANCEL',
        onPress: () => {
          this.props.navigation.goBack();
        },
        style: 'cancel',
      },
      {
        text: 'GALLERY',
        onPress: () => {
          this.updateStateData({
            imageSelectionType: setImageSelectionType.GALLERY as any,
          });
          return Promise.resolve();
        },
      },
      {
        text: 'CAMERA',
        onPress: () => {
          this.updateStateData({
            imageSelectionType: setImageSelectionType.CAMERA as any,
          });
          return Promise.resolve();
        },
      },
    ]);
  }

  private getImage() {
    const option = {
      mediaType: 'photo',
      includeBase64: true,
    };
    if (this.state.data.imageSelectionType == setImageSelectionType.CAMERA) {
      launchCamera(option as any, response =>
        this.setSelectionResponse(response),
      );
    } else if (
      this.state.data.imageSelectionType == setImageSelectionType.GALLERY
    ) {
      launchImageLibrary(option as any, response =>
        this.setSelectionResponse(response),
      );
    } else {
      return;
    }
  }

  private setSelectionResponse(response: any) {
    // console.log('setSelectionResponse', response);
    if (!response.errorCode) {
      // this.updateStateData({ base64: response.base64 });
      if (response.assets && response.assets.length) {
        this.props.route.params.updateData({
          ...response.assets[0],
        });
      }
      // this.props.route.params.updateData({
      //     base64: response.base64,
      // });
      this.props.navigation.goBack();
    }
  }
}
