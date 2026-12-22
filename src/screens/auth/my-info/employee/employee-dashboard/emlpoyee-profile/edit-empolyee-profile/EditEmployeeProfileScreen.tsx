import React from 'react';
import {Styles} from './EditEmployeeProfileScreenStyle';

import UserContext from '../../../../../../../context/UserContext';

import {Alert, KeyboardAvoidingView, ScrollView} from 'react-native';
import I18n from 'i18n-js';
import {
  ControlErrorModel,
  ScreenDataModel,
} from '../../../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../../../core/components/base-screen/BaseScreenComponent';
import {ProfileService} from '../../../../../../../business/api/ProfileService';
import {
  TouchableOpacityButton,
  View,
} from '../../../../../../../core/theme/Themed';
import {LabelTextInputRef} from '../../../../../../../core/theme/LabelTextInput';
import {FieldValidator} from '../../../../../../../core/utility/Validator';
import {ERROR_MESSAGE} from '../../../../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  name?: string;
  errors?: {[key: string]: ControlErrorModel};
}
export class EditEmployeeProfileScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  private profileService: ProfileService;
  declare context: React.ContextType<typeof UserContext>;
  constructor(props: any) {
    super(props, {errors: {} as any, name: props.route.params.name});
    this.profileService = new ProfileService();
    this.isEmployee = true;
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
    this.updateStateData({errors});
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
      let {name} = this.state.data;
      this.setState({inProgress: true});
      this.profileService
        .updateEmployeeName(this.context.user.CustomerData.phoneno, name as any)
        .then((response: any) => {
          // console.log('updateEmployeeName', response);
          this.setState({inProgress: false});

          if (!response || response.error) {
            Alert.alert(
              'Employee Profile Update Failed',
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
            Alert.alert(Geti18Name('Note'), response.message);
            this.props.navigation.goBack();
          }
        });
    }
  }
}
