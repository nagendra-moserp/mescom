import React, {Component} from 'react';
import {Linking, Image} from 'react-native';
import {AppImages} from '../../../assets/images/AppImages';
import {Contact} from '../../../core/constants/AppConstants';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {
  TouchableOpacity,
  TouchableOpacityButton,
  View,
} from '../../../core/theme/Themed';

export class HelpLineScreen extends Component {
  constructor(props: any) {
    super(props);
  }
  componentDidMount() {
    this.onDial();
  }

  render() {
    return (
      <React.Fragment>
        <View
          style={{
            flex: 1,
            justifyContent: 'flex-end',
            marginBottom: '25%',
          }}>
          <View style={{flex: 1, ...BaseStyle.BaseCenterAlignment}}>
            <Image source={AppImages.logo} style={{height: 300, width: 300}} />
          </View>
          <TouchableOpacity
            onPress={() => this.onDial()}
            style={{alignItems: 'center'}}>
            {/* <Icon type="MaterialIcons" name="call" /> */}

            <TouchableOpacityButton text="Call 1912"></TouchableOpacityButton>
          </TouchableOpacity>
        </View>
      </React.Fragment>
    );
  }

  onDial() {
    Linking.openURL(Contact.Dial1912).then(() => {});
  }
}
