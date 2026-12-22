import React, {Component} from 'react';
import {Alert, Platform, Share} from 'react-native';
import {AppImages} from '../../../assets/images/AppImages';
import {Contact} from '../../../core/constants/AppConstants';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {ColorTheme} from '../../../core/theme/Colors';
import {
  BGView,
  Text,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';
import QRCode from 'react-native-qrcode-svg';

export class ShareScreen extends Component {
  appLink = '';

  constructor(props: any) {
    super(props);
    this.appLink =
      Platform.OS == 'ios' ? Contact.iosAppLink : Contact.androidAppLink;
  }

  componentDidMount() {
    this.onShare();
  }

  onShare = async () => {
    try {
      const result = await Share.share({
        message: `Nanna MESCOM ${
          Platform.OS == 'ios' ? 'iOS' : 'Android'
        } Application - ${this.appLink}`,
        url: this.appLink,
        title: 'Nanna MESCOM Mobile Application',
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error: any) {
      Alert.alert('Account Add Failed', error.message);
    }
  };

  render() {
    return (
      <View
        style={{
          height: '80%',
          paddingHorizontal: 20,
          paddingVertical: 20,
        }}>
        <BGView
          style={{
            flex: 1,
            borderRadius: 6,
            ...BaseStyle.BaseCenterAlignment,
          }}>
          <View style={{width: '70%', alignItems: 'center'}}>
            <Text
              style={{
                marginVertical: 10,
                color: ColorTheme.BLUE,
                fontWeight: 'bold',
                fontSize: 20,
                marginBottom: 5,
              }}>
              ನನ್ನ ಮೆಸ್ಕಾಂ
            </Text>
            <QRCode
              size={200}
              value={this.appLink}
              logo={AppImages.logo}
              logoSize={60}
              logoBackgroundColor={ColorTheme.WHITE}
            />

            <Text
              style={{
                marginVertical: 10,
                color: ColorTheme.BLUE,
                fontWeight: 'bold',
                fontSize: 20,
                marginBottom: 5,
              }}>
              Nanna MESCOM
            </Text>
          </View>
          {/* <TouchableOpacityButton onPress={this.onShare} text="Share" /> */}
        </BGView>
        <BGView
          style={{
            borderRadius: 6,
            ...BaseStyle.BaseCenterAlignment,
            marginTop: 10,
          }}>
          <View
            style={{
              width: '80%',
              paddingLeft: 10,
              flexDirection: 'row',
              justifyContent: 'space-evenly',
            }}>
            {/* <TouchableOpacityButton textStyle={{ color: ColorTheme.BLUE, fontSize: 14 }} style={{ backgroundColor: 'transparent', height: 30, width: 80, borderWidth: 1, borderColor: ColorTheme.BLUE }} text={"Save"} >
                </TouchableOpacityButton> */}
            <TouchableOpacityButton
              textStyle={{color: ColorTheme.BLUE, fontSize: 14}}
              style={{
                backgroundColor: 'transparent',
                height: 40,
                width: 100,
                borderWidth: 1,
                borderColor: ColorTheme.BLUE,
              }}
              text={'Share'}
              onPress={this.onShare}></TouchableOpacityButton>
          </View>
        </BGView>
      </View>
    );
  }
}
