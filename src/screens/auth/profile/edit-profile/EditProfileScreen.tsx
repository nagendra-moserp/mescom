import React from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {Styles} from './EditScreenStyle';
import UserContext from '../../../../context/UserContext';
import {GetStackOptions} from '../../../../navigation/NavigationUtilityFunctions';
import {Alert, KeyboardAvoidingView, ScrollView} from 'react-native';
import {
  ControlErrorModel,
  ScreenDataModel,
} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {ProfileService} from '../../../../business/api/ProfileService';
import {
  Picker,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {FieldValidator} from '../../../../core/utility/Validator';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {DateTimePickerInputRef} from '../../../../core/theme/DateTimePicker';
import {Geti18Name} from '../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  aadhar?: string;
  address?: string;
  dob?: Date;
  emailid?: string;
  familyid?: string;
  gender?: string;
  isactive?: boolean;
  mobileno?: string;
  name?: string;
  userid?: number;
  errors?: {[key: string]: ControlErrorModel};
}
export class EditProfileScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;
  private profileService: ProfileService;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetStackOptions(navigation, route, true, Geti18Name('Edit Profile')),
    // headerRight: () => (
    //   // <View style={{ flexDirection: 'row', alignItems: 'center' }}>
    //   //   <TouchableOpacity onPress={() => navigation.navigate('HomeScreen', { update: true })}><Text style={{ color: ColorTheme.WHITE, paddingRight: 15 }} type="L">Done</Text></TouchableOpacity>
    //   // </View>
    // ),
  });

  constructor(props: any) {
    super(props, {errors: {} as any});
    this.profileService = new ProfileService();
  }

  protected loadData(): Promise<any> {
    return this.getProfile();
  }

  protected setupData(): void {
    this.setFieldValidators();
    super.setupData();
  }

  renderScreen(): React.ReactNode {
    return (
      <KeyboardAvoidingView
        // behavior="padding"
        style={{flex: 1}}
        // keyboardVerticalOffset={Layout.window.height / 10}
      >
        <ScrollView style={Styles.container}>
          <View style={Styles.profileInfoContainer}>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={35}
                label={Geti18Name('Name')}
                error={this.state.data.errors?.name}
                value={this.state.data.name}
                onChangeText={name => {
                  let errors = this.state.data.errors as any;
                  errors['name'] = FieldValidator(
                    'name',
                    name,
                    errors?.name.optional,
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({name});
                }}></LabelTextInputRef>
            </View>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={10}
                label={Geti18Name('Phone Number')}
                keyboardType={'numeric'}
                editable={false}
                value={this.state.data.mobileno}
                onChangeText={mobileno =>
                  this.updateStateData({mobileno})
                }></LabelTextInputRef>
            </View>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={100}
                label={Geti18Name('Profile_Screen.Email')}
                keyboardType={'email-address'}
                value={this.state.data.emailid}
                error={this.state.data.errors?.emailid}
                onChangeText={emaild => {
                  let errors = this.state.data.errors as any;
                  errors['emailid'] = FieldValidator(
                    'email',
                    emaild,
                    errors?.emaild.optional,
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({emailid: emaild});
                }}></LabelTextInputRef>
            </View>
            <View style={Styles.profileInfo}>
              <Picker
                labelText={Geti18Name('Profile_Screen.Gender')}
                error={this.state.data.errors?.gender}
                enabled={!this.state.inProgress}
                selectedValue={this.state.data.gender}
                options={
                  [
                    {label: 'Male', key: 'Male'},
                    {label: 'Female', key: 'Female'},
                    {label: 'Other', key: 'Other'},
                    {
                      label: 'Do not disclose',
                      key: 'Do not disclose',
                    },
                  ] as any
                }
                onValueChange={gender => {
                  let errors = this.state.data.errors as any;
                  errors['gender'] = FieldValidator(
                    'gender',
                    gender as string,
                    errors?.gender.optional,
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({
                    gender: gender as string,
                  });
                }}></Picker>
            </View>
            <View style={Styles.profileInfo}>
              <DateTimePickerInputRef
                label={Geti18Name('Profile_Screen.DOB')}
                mode={'date'}
                value={this.state.data.dob as any}
                onChange={(event, dob) => {
                  this.updateStateData({dob: dob});
                }}
              />
            </View>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={12}
                label={Geti18Name('Profile_Screen.Aadhar')}
                keyboardType={'numeric'}
                value={this.state.data.aadhar}
                onChangeText={aadhar =>
                  this.updateStateData({aadhar})
                }></LabelTextInputRef>
            </View>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={300}
                label={Geti18Name('Profile_Screen.Address')}
                multiline={true}
                keyboardType={'default'}
                value={this.state.data.address}
                onChangeText={address =>
                  this.updateStateData({address})
                }></LabelTextInputRef>
            </View>
            <View style={Styles.profileInfo}>
              <LabelTextInputRef
                maxLength={12}
                label={Geti18Name('Profile_Screen.Family ID')}
                keyboardType={'numeric'}
                value={this.state.data.familyid}
                onChangeText={familyid =>
                  this.updateStateData({familyid})
                }></LabelTextInputRef>
            </View>
            <View style={Styles.buttonContainer}>
              <TouchableOpacityButton
                text={Geti18Name('Save')}
                disabled={
                  this.state.inProgress || !this.validateErrorData().valid
                }
                inProgress={this.state.inProgress}
                onPress={() => this.onSave()}></TouchableOpacityButton>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    );
  }

  private setFieldValidators(): void {
    let errors = {} as any;
    errors['name'] = {valid: false, optional: false};
    errors['aadhar'] = {valid: true, optional: true};
    errors['address'] = {valid: true, optional: true};
    errors['dob'] = {valid: true, optional: true};
    errors['emaild'] = {valid: true, optional: true};
    errors['familyid'] = {valid: true, optional: true};
    errors['gender'] = {valid: false, optional: false};
    this.updateStateData({errors});
  }

  private getProfile() {
    return this.profileService
      .getProfileByMob({
        mobileno: this.context.user.CustomerData.phoneno,
      })
      .then((response: any) => {
        // console.log('getProfileByMob', response);
        if (response && !response.error && response.profileinfo) {
          this.updateStateData({...response.profileinfo[0]});
        }
      });
  }

  private validateErrorData(): {valid: boolean; message: string} {
    let validator: {
      valid: boolean;
      message: string;
      optional?: boolean;
    } = {valid: true} as any;
    for (const property in this.state.data.errors) {
      let errors = this.state.data.errors as any;
      validator = errors[property];
      if (!validator.valid) {
        if (!validator.message && !validator.valid) {
          validator = FieldValidator(
            property as any,
            (this.state.data as any)[property] as any,
            validator.optional,
          );
          errors[property] = validator;
          // console.log('validator', validator);
          this.updateStateData({errors});
          return validator;
        }
        return validator;
      }
    }
    return validator;
  }

  private onSave() {
    const validator = this.validateErrorData();
    if (!validator.valid) {
      Alert.alert(Geti18Name('Note'), validator.message);
    } else {
      let {aadhar, address, dob, mobileno, emailid, familyid, gender, name} =
        this.state.data;
      this.setState({inProgress: true});
      this.profileService
        .updateProfile({
          aadhar,
          address,
          dob,
          emailid,
          mobileno,
          familyid,
          gender,
          name,
        } as any)
        .then((response: any) => {
          // console.log('updateProfile', response);
          this.setState({inProgress: false});

          if (!response || response.error) {
            Alert.alert(
              'Profile Update Failed',
              response.message || ERROR_MESSAGE.SERVICE_ERROR,
              [
                {
                  text: 'CANCEL',
                  onPress: () => {
                    return Promise.resolve();
                  },
                  style: 'cancel',
                },
                {
                  text: 'TRY Again',
                  onPress: () => {
                    return this.onSave();
                  },
                },
              ],
            );
          } else {
            let {CustomerData, ...otherProps} = this.context.user;
            CustomerData.address = address;
            CustomerData.dob = dob;
            CustomerData.email = emailid;
            CustomerData.gender = gender;
            CustomerData.name = name;
            CustomerData.phoneno = mobileno;

            const user = {
              ...otherProps,
              CustomerData,
            };
            this.context.setUser(user);
            this.setToken(user);
            this.props.navigation.goBack();
            Alert.alert(Geti18Name('Note'), response.message);
          }
        });
    }
  }

  private setToken(user: {}): Promise<void> {
    return AsyncStorage.setItem('user', JSON.stringify(user)).then(() => {
      return Promise.resolve();
    });
  }
}
