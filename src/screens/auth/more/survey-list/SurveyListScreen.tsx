import React from 'react';
import {FlatList, SafeAreaView} from 'react-native';
import {SurveyService} from '../../../../business/api/SurveyService';

import UserContext from '../../../../context/UserContext';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../core/theme/Colors';
import {BaseScreenStyle} from '../../../../core/theme/StyledText';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  View,
} from '../../../../core/theme/Themed';
import {Styles} from './SurveyListScreenStyle';

interface survey {
  surveyid: boolean;
  title: string;
  start_date: string;
  expiry_date: string;
  active: boolean;
  issubmitted: string;
  url: string;
}

interface screenDataModel extends ScreenDataModel {
  meterReadings?: [];
}
export class SurveyListScreen extends BaseScreenComponent<screenDataModel> {
  private surveyService: SurveyService;

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {meterReadings: []});
    this.surveyService = new SurveyService();
  }

  protected loadData(): Promise<any> {
    return this.getSurveyList();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <View style={Styles.container}>{this.renderSurveyList()}</View>
      </SafeAreaView>
    );
  }

  private renderSurveyList(): React.ReactNode {
    return (
      <View style={{flex: 1}}>
        <FlatList
          data={this.state.data.meterReadings}
          style={{width: '100%'}}
          keyExtractor={(item, index) => index.toString()}
          renderItem={({item, index}) => (
            <View style={{marginTop: 5}}>{this.renderSurvey(item)}</View>
          )}
          ListEmptyComponent={this.renderEmptySurvey() as any}
        />
      </View>
    );
  }

  private renderSurvey(item: survey): React.ReactNode {
    const startDate = new Date(item.start_date);
    const endDate = new Date(item.expiry_date);
    return (
      <ShadowView style={Styles.readingListContainer}>
        <TouchableOpacity
          disabled={!item.active}
          onPress={() => this.onSurveyDetails(item)}>
          <View style={[Styles.readingContainer, {paddingBottom: 5}]}>
            <Text type="T" style={{color: ColorTheme.BLUE}}>
              {item.title}
            </Text>
          </View>
          <View style={Styles.readingContainer}>
            <View style={{flex: 1}}>
              <View style={{flex: 1, flexDirection: 'row'}}>
                <Text> Start Date :</Text>
                <Text type="T" style={{color: ColorTheme.BLUE}}>
                  {startDate.toLocaleDateString()}
                </Text>
              </View>
              <View style={{flex: 1, flexDirection: 'row'}}>
                <Text> End Date :</Text>
                <Text type="T" style={{color: ColorTheme.BLUE}}>
                  {endDate.toLocaleDateString()}
                </Text>
              </View>
            </View>
            <View style={Styles.readingData}>
              <Text
                type="T"
                style={{
                  color: ColorTheme.GREEN,
                }}>
                {item.active ? 'Active' : ''}
              </Text>
            </View>
          </View>
        </TouchableOpacity>
      </ShadowView>
    );
  }

  private renderEmptySurvey(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          alignSelf: 'center',
          marginVertical: 10,
          width: '95%',
          borderRadius: 6,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>No survey's available</Text>
        </View>
      </ShadowView>
    );
  }

  private getSurveyList() {
    return this.surveyService
      .getSurveyList(this.context.user.CustomerData.phoneno)
      .then((response: any) => {
        // console.log('getSurveyList', response);
        if (response.data) {
          this.updateStateData({
            meterReadings: response.data,
          });
        }
      });
  }

  private onSurveyDetails(item: survey) {
    this.navigateTo('Shared', {
      screen: 'WebScreen',
      params: {name: 'Submit Survey', ...item},
    });
  }
}
