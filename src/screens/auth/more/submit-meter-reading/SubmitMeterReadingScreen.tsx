import React from 'react';
import {ScrollView} from 'react-native-gesture-handler';

import {Styles} from './SubmitMeterReadingScreenStyle';
import UserContext from '../../../../context/UserContext';
import {Alert, Image} from 'react-native';
import {Geti18Name} from '../../../../i18n/i18n';
import {
  View,
  TouchableOpacityButton,
  Text,
  ImageCapture,
  TouchableOpacity,
  Icon,
} from '../../../../core/theme/Themed';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {MeterReadingService} from '../../../../business/api/MeterReadingService';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ColorTheme} from '../../../../core/theme/Colors';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  receiveCallBack?: boolean;
  captureMyLocation?: boolean;
  kwh?: string;
  kwhphoto?: string;
  md?: string;
  mdphoto?: string;
  pf?: string;
  pfphoto?: string;
}
export class SubmitMeterReadingScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private meterReadingService: MeterReadingService;

  constructor(props: any) {
    super(props, {accountId: ''});
    this.meterReadingService = new MeterReadingService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected loadDataOnMount(): Promise<any> {
    return this.checkMeterReading();
  }

  protected renderScreen(): React.ReactNode {
    const {defaultAccountNumber} = this.context.user;
    let dd: any = new Date().getDate();
    let mm: any = new Date().getMonth() + 1;
    let yyyy = new Date().getFullYear();
    if (dd < 10) {
      dd = '0' + dd;
    }
    if (mm < 10) {
      mm = '0' + mm;
    }
    return (
      <ScrollView>
        <View style={Styles.container}>
          <View
            style={{
              justifyContent: 'flex-start',
              width: '100%',
              paddingHorizontal: 20,
              paddingTop: 20,
            }}>
            <Text type="L">
              {Geti18Name('Account ID')} :{' '}
              <Text type="B">{defaultAccountNumber}</Text>
            </Text>
            <Text type="L">
              {Geti18Name('Date')} :{' '}
              <Text type="B">{dd + '-' + mm + '-' + yyyy}</Text>
            </Text>
          </View>
          <View style={[Styles.controlContainer, {paddingTop: 0}]}>
            <LabelTextInputRef
              onChangeText={kwh => {
                this.updateStateData({kwh});
              }}
              value={this.state.data.kwh}
              style={{textAlignVertical: 'top'}}
              label={'KWH'}></LabelTextInputRef>
          </View>
          <View style={Styles.controlContainer}>
            {!this.state.data.kwhphoto && (
              <ImageCapture
                labelText={'KWH ' + Geti18Name('Image')}
                disabled={this.state.inProgress}
                onPress={() =>
                  this.onCapture('KWH', 'kwhphoto')
                }></ImageCapture>
            )}
            {this.state.data.kwhphoto && (
              <View
                style={{
                  flex: 1,
                  width: '100%',
                }}>
                <Image
                  style={{height: 130, width: '100%'}}
                  source={{
                    uri: 'data:image/png;base64,' + this.state.data.kwhphoto,
                  }}
                />
                <TouchableOpacity
                  style={Styles.imageReplaceIcon}
                  onPress={() => this.onCapture('KWH', 'kwhphoto')}>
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
              onChangeText={md => {
                this.updateStateData({md});
              }}
              value={this.state.data.md}
              style={{textAlignVertical: 'top'}}
              label={'MD'}></LabelTextInputRef>
          </View>
          <View style={Styles.controlContainer}>
            {!this.state.data.mdphoto && (
              <ImageCapture
                labelText={'MD ' + Geti18Name('Image')}
                disabled={this.state.inProgress}
                onPress={() => this.onCapture('MD', 'mdphoto')}></ImageCapture>
            )}
            {this.state.data.mdphoto && (
              <View
                style={{
                  flex: 1,
                  height: '100%',
                  width: '100%',
                }}>
                <Image
                  style={{height: 130, width: '100%'}}
                  source={{
                    uri: 'data:image/png;base64,' + this.state.data.mdphoto,
                  }}
                />
                <TouchableOpacity
                  style={Styles.imageReplaceIcon}
                  onPress={() => this.onCapture('MD', 'mdphoto')}>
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
              onChangeText={pf => {
                this.updateStateData({pf});
              }}
              value={this.state.data.pf}
              style={{textAlignVertical: 'top'}}
              label={'PF'}></LabelTextInputRef>
          </View>
          <View style={Styles.controlContainer}>
            {!this.state.data.pfphoto && (
              <ImageCapture
                labelText={'PF ' + Geti18Name('Image')}
                disabled={this.state.inProgress}
                onPress={() => this.onCapture('PF', 'pfphoto')}></ImageCapture>
            )}
            {this.state.data.pfphoto && (
              <View
                style={{
                  flex: 1,
                  height: '100%',
                  width: '100%',
                }}>
                <Image
                  style={{height: 130, width: '100%'}}
                  source={{
                    uri: 'data:image/png;base64,' + this.state.data.pfphoto,
                  }}
                />
                <TouchableOpacity
                  style={Styles.imageReplaceIcon}
                  onPress={() => this.onCapture('PF', 'pfphoto')}>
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
          <View
            style={[Styles.buttonContainer, {marginTop: 60, marginBottom: 30}]}>
            <TouchableOpacityButton
              disabled={this.state.inProgress}
              inProgress={this.state.inProgress}
              text={Geti18Name('Submit')}
              onPress={() => this.onReport()}></TouchableOpacityButton>
          </View>
        </View>
      </ScrollView>
    );
  }

  private onReport() {
    const {CustomerData, defaultAccountNumber} = this.context.user;
    // console.log('context', this.context)
    const {kwh, kwhphoto, md, mdphoto, pf, pfphoto} = this.state.data;

    if (!kwh) {
      Alert.alert(Geti18Name('Note'), `KWH can't be empty.`);
      return;
    }
    if (!kwhphoto) {
      Alert.alert(Geti18Name('Note'), `Please capture KWH Image.`);
      return;
    }
    this.setState({inProgress: true});
    let request = {
      accountid: defaultAccountNumber,
      submittedby: CustomerData.phoneno,
      kwh,
      kwhphoto,
      md,
      mdphoto,
      pf,
      pfphoto,
    };
    this.submitMeterReading(request);
  }

  private submitMeterReading(request: any) {
    this.meterReadingService
      .submitMeterReading(request)
      .then((response: any) => {
        this.setState({inProgress: false});
        // console.log('Sumbit Meter Reading', response)
        if (!response || response.error) {
          Alert.alert(
            'Meter Reading Submission Failed',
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
            'Meter Reading Submission Successful',
            response?.message || ERROR_MESSAGE.SERVICE_ERROR,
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

  private onCapture(name: string, type: string) {
    this.props.navigation.navigate('Shared', {
      screen: 'CaptureImageScreen',
      params: {
        name,
        updateData: this.updateData.bind(this, type),
      },
    });
  }

  private updateData(type: string, data: any) {
    // console.log(type);
    // console.log('base64' + data);
    let image: any = {};
    image[type] = data.base64;
    this.updateStateData({...image});
    // console.log(type, image);
    // alert('come back status: ' + data);
    // some other stuff
  }

  private checkMeterReading(): Promise<any> {
    const {defaultAccountNumber} = this.context.user;

    if (!defaultAccountNumber) {
      Alert.alert(
        Geti18Name('Note'),
        'No account exist. \n Please add account',
      );
      this.props.navigation.goBack();
      return Promise.resolve(null);
    }
    return this.meterReadingService
      .checkIfMeterReadingDataSubmittedForThisMonth(defaultAccountNumber)
      .then((response: any) => {
        // console.log(
        //     'checkIfMeterReadingDataSubmittedForThisMonth',
        //     response
        // );
        if (response && response.error) {
          Alert.alert(
            'Meter Reading Submission',
            response.message || ERROR_MESSAGE.METER_READING_SUBMISSION_ERROR,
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
        return Promise.resolve();
      });
  }
}
