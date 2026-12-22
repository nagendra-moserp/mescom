import React from 'react';
import {Styles} from './FeedbackScreenStyle';
import UserContext from '../../../../context/UserContext';
import {Alert, ScrollView} from 'react-native';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../../core/components/base-screen/BaseScreenComponentOnMount';
import {FeedbackService} from '../../../../business/api/FeedbackService';
import {
  Picker,
  TouchableOpacityButton,
  View,
} from '../../../../core/theme/Themed';
import {LabelTextInputRef} from '../../../../core/theme/LabelTextInput';
import {ERROR_MESSAGE} from '../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  feedbackId?: number;
  officeName?: string;
  description?: string;
  receiveCallBack?: boolean;
  captureMyLocation?: boolean;
}
export class FeedbackScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private feedbackService: FeedbackService;
  private feedbackTypes: Array<any>;

  constructor(props: any) {
    super(props, {accountId: '', description: ''});
    this.feedbackTypes = [];
    this.feedbackService = new FeedbackService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected loadDataOnMount(): Promise<any> {
    return this.getCategory();
  }

  protected renderScreen(): React.ReactNode {
    const {defaultAccountNumber} = this.context.user;

    return (
      <ScrollView>
        <View style={Styles.container}>
          <View style={Styles.controlContainer}>
            <Picker
              labelText={Geti18Name('Feedback Type')}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.feedbackId}
              options={this.feedbackTypes}
              labelKey={'feedbacktype_name'}
              valueKey={'feedbacktypeid'}
              onValueChange={(feedbackId: any) => {
                this.updateStateData({feedbackId});
              }}></Picker>
          </View>
          <View style={Styles.controlContainer}>
            <LabelTextInputRef
              onChangeText={description => {
                this.updateStateData({description});
              }}
              value={this.state.data.description}
              style={{textAlignVertical: 'top'}}
              regex={/[^\s]/}
              label={Geti18Name('Feedback Description')}
              multiline={true}></LabelTextInputRef>
          </View>
          <View style={Styles.controlContainer}>
            <LabelTextInputRef
              onChangeText={officeName => {
                this.updateStateData({officeName});
              }}
              value={this.state.data.officeName}
              style={{textAlignVertical: 'top'}}
              regex={/[^\s]/}
              label={Geti18Name('Office Name')}
              // multiline={true}
            ></LabelTextInputRef>
          </View>

          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              disabled={
                this.state.inProgress ||
                this.state.data.description?.length == 0
              }
              inProgress={this.state.inProgress}
              text={Geti18Name('Submit')}
              onPress={() => this.onSubmit()}></TouchableOpacityButton>
          </View>
        </View>
      </ScrollView>
    );
  }

  private onSubmit() {
    const {CustomerData} = this.context.user;
    const {feedbackId: categoryId, description, officeName} = this.state.data;

    if (!categoryId) {
      Alert.alert(Geti18Name('Note'), `Feedback Type can't be empty.`);
      return;
    }

    if (!description) {
      Alert.alert(Geti18Name('Note'), `Feedback description can't be empty.`);
      return;
    }
    let request = {
      mobileno: CustomerData.phoneno,
      ref_feedbacktype_id: categoryId as number,
      feedbackdescription: description as string,
    };

    this.createFeedback(request);
  }

  private getCategory() {
    return this.feedbackService.getFeedbackTypes().then((response: any) => {
      // console.log('getFeedbackTypes', response);
      if (response && response.feedbacktype) {
        this.feedbackTypes = response.feedbacktype as any;
        this.updateStateData({
          feedbackId: this.feedbackTypes[0].feedbacktypeid,
        });
      }
    });
  }

  private createFeedback(request: any) {
    this.feedbackService.createFeedback(request).then((response: any) => {
      this.setState({inProgress: false});
      // console.log('createFeedback', response);
      if (!response || response.error) {
        Alert.alert(
          'Feedback Submission Failed',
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
          'Feedback Submission Successful',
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
}
