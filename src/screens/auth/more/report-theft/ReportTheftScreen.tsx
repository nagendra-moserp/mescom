import React from 'react';
import {ScrollView} from 'react-native-gesture-handler';
import Geolocation from '@react-native-community/geolocation';

import {Styles} from './ReportTheftScreenStyle';
import UserContext from '../../../../context/UserContext';
import {Alert, Image} from 'react-native';

import I18n from 'i18n-js';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {
  View,
  TouchableOpacityButton,
  ImageCapture,
  TouchableOpacity,
  Icon,
} from '../../../../core/theme/Themed';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {TheftReportService} from '../../../../business/api/TheftReportService';
import {Geti18Name} from '../../../../i18n/i18n';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ColorTheme} from '../../../../core/theme/Colors';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  description?: string;
  receiveCallBack?: boolean;
  captureMyLocation?: boolean;
  base64?: string;
}
export class ReportTheftScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private theftReportService: TheftReportService;

  constructor(props: any) {
    super(props, {accountId: '', description: ''});
    this.theftReportService = new TheftReportService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView>
        <View style={Styles.container}>
          <View style={Styles.controlContainer}>
            {!this.state.data.base64 && (
              <ImageCapture
                labelText={Geti18Name('Report Theft')}
                disabled={this.state.inProgress}
                onPress={() => this.onCapture()}></ImageCapture>
            )}
            {this.state.data.base64 && (
              <View
                style={{
                  flex: 1,
                  height: '100%',
                  width: '100%',
                }}>
                <Image
                  style={{height: 130, width: '100%'}}
                  source={{
                    uri: 'data:image/png;base64,' + this.state.data.base64,
                  }}
                />
                <TouchableOpacity
                  style={Styles.imageReplaceIcon}
                  onPress={() => this.onCapture()}>
                  <Icon
                    type="MaterialIcons"
                    style={{color: ColorTheme.WHITE}}
                    size={40}
                    name="find-replace"
                  />
                </TouchableOpacity>
              </View>
            )}
          </View>
          <View style={Styles.controlContainer}>
            <LabelTextInputRef
              onChangeText={description => {
                this.updateStateData({description});
              }}
              value={this.state.data.description}
              style={{textAlignVertical: 'top'}}
              label={Geti18Name('Description')}
              multiline={true}></LabelTextInputRef>
          </View>

          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              disabled={
                this.state.inProgress ||
                this.state.data.description?.length == 0
              }
              inProgress={this.state.inProgress}
              text={Geti18Name('Submit')}
              onPress={() => this.onReport()}></TouchableOpacityButton>
          </View>
        </View>
      </ScrollView>
    );
  }

  private onReport() {
    const {CustomerData} = this.context.user;
    // console.log('context', this.context)
    const {description, base64} = this.state.data;

    if (!description) {
      Alert.alert(Geti18Name('Note'), `Feedback description can't be empty.`);
      return;
    }
    this.setState({inProgress: true});
    let request = {
      description,
      latitude: '',
      longitude: '',
      reportedby: CustomerData.phoneno,
      photo: base64,
    };
    this.getLocation().then(
      value => {
        if (value.isLocated && value.position) {
          request.latitude = value.position.coords.latitude.toString();
          request.longitude = value.position.coords.longitude.toString();
        }
        this.createTheftReport(request);
      },
      error => Alert.alert(error.message),
    );
  }

  private createTheftReport(request: any) {
    this.theftReportService.createTheftReport(request).then((response: any) => {
      // console.log('createTheftReport', response);
      this.setState({inProgress: false});
      if (!response || response.error) {
        Alert.alert(
          'Theft Report Failed',
          response?.message || ERROR_MESSAGE.SERVICE_ERROR,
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
              onPress: () => {
                // console.log('TRY Pressed');
              },
            },
          ],
        );
      } else {
        Alert.alert(
          'Theft Report Successful',
          response?.message || ERROR_MESSAGE.REPORT_THEFT_SUCCESS,
          [
            {
              text: 'OK',
              onPress: () => {
                this.props.navigation.goBack();
              },
              style: 'cancel',
            },
          ],
        );
      }
    });
  }

  private onCapture() {
    this.props.navigation.navigate('Shared', {
      screen: 'CaptureImageScreen',
      params: {
        name: 'Capture Theft Incident',
        updateData: this.updateData.bind(this),
      },
    });
  }

  private updateData(data: any) {
    // console.log(data.base64);
    this.updateStateData({base64: data.base64});
    // console.log(this.state.data.base64);
    // alert('come back status: ' + data);
    // some other stuff
  }

  private getLocation(): Promise<{
    isLocated: boolean;
    position?: any;
  }> {
    return new Promise(resolve => {
      Geolocation.getCurrentPosition(
        position => {
          return resolve({isLocated: true, position});
        },
        error => {
          Alert.alert(
            'Location access failed',
            error.message || ERROR_MESSAGE.LOCATION_ERROR,
            [
              {
                text: 'CANCEL',
                onPress: () => {
                  return resolve({isLocated: false});
                },
                style: 'cancel',
              },
              {
                text: 'Proceed without location',
                onPress: () => {
                  return resolve({isLocated: true});
                },
              },
            ],
          );
        },
      );
    });
  }
}
