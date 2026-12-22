import React from 'react';

import {Styles} from './FrequentlyAskedQuestionsScreenStyle';
import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {DataService} from '../../../business/api/DataService';
import {Icon, Picker, ShadowView, Text, View} from '../../../core/theme/Themed';
import {ScrollView} from 'react-native';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {Geti18Name} from '../../../i18n/i18n';

interface screenDataModel extends ScreenDataModel {
  categories?: Array<any>;
  questions?: Array<any>;
  categoryId?: string;
}
export class FrequentlyAskedQuestionsScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  constructor(props: any) {
    super(props, {categoryId: '', categories: [], questions: []});
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getQuestionCategory();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <View style={Styles.controlContainer}>
          <Picker
            addEmptyOption={false}
            labelText={Geti18Name('Category')}
            enabled={!this.state.inProgress}
            selectedValue={this.state.data.categoryId}
            options={this.state.data.categories as any}
            labelKey={'faqcat_name'}
            valueKey={'faqcat_id'}
            onValueChange={categoryId => {
              this.onCategoryChange(categoryId as string);
            }}>
            {' '}
          </Picker>
        </View>
        {this.renderQuestions()}
      </View>
    );
  }

  private renderQuestions(): React.ReactNode {
    const questions: any = this.state.data.questions;
    return (
      <View
        style={{
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
        }}>
        {/* <FlatList
        data={(this.state.data.questions)}
        keyExtractor={(item, index) => index.toString()}
        ListEmptyComponent={this.renderEmptyQuestions() as any}
        renderItem={({ item, index }) => (
          <View key={index} style={{ elevation: 5 }}>{this.renderQuestion(item, index)}
          </View>
        )}
      /> */}

        {questions && questions.length ? (
          <ScrollView style={{flex: 1, marginBottom: 10}}>
            {questions?.map(
              (item: any, index: string | number | null | undefined) => {
                return (
                  <View
                    key={index}
                    style={{
                      elevation: 5,
                      marginBottom: questions.length - 1 == index ? 10 : 0,
                    }}>
                    {this.renderQuestion(item, index as any)}
                  </View>
                );
              },
            )}
          </ScrollView>
        ) : (
          this.renderEmptyQuestions()
        )}
      </View>
    );
  }

  private renderQuestion(item: any, index: number): React.ReactNode {
    return (
      <ShadowView
        style={{
          flex: 1,
          flexDirection: 'column',
          marginHorizontal: 10,
          marginTop: 5,
          minHeight: 80,
        }}>
        <View
          style={{
            flex: 1,
            minHeight: 20,
            paddingTop: 10,
            elevation: 5,
          }}>
          <View style={{flex: 1, paddingHorizontal: 15}}>
            <Text
              style={{
                fontSize: 12,
                fontWeight: 'bold',
                color: ColorTheme.BLUE,
              }}>
              {item.faqquestion}
            </Text>
            <Text
              style={{
                fontSize: 12,
                paddingHorizontal: 5,
                paddingVertical: 5,
                textAlign: 'justify',
              }}>
              {item.faqanswer}
            </Text>
          </View>
        </View>
      </ShadowView>
    );
  }

  private renderEmptyQuestions(): React.ReactNode {
    return (
      <ShadowView
        style={{
          flex: 1,
          flexDirection: 'row',
          marginTop: 5,
          minHeight: 80,
          width: '100%',
          ...BaseStyle.BaseCenterAlignment,
        }}>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'center',
            width: '90%',
          }}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>No Questions</Text>
        </View>
      </ShadowView>
    );
  }

  private onCategoryChange(categoryId: string) {
    this.getQuestions(categoryId);
  }

  private getQuestionCategory() {
    return this.dataService.getFAQuestionCategories().then((response: any) => {
      // console.log('getFAQuestionCategories', response)
      if (response.FAQCatg) {
        this.updateStateData({categories: response.FAQCatg});
        return this.getQuestions(response.FAQCatg[0].faqcat_id);
      }
    });
  }

  private getQuestions(categoryId: string) {
    return this.dataService.getFAQuestions(categoryId).then((response: any) => {
      // console.log('getQuestions', response)
      if (response.FAQData) {
        this.updateStateData({
          questions: response.FAQData,
          categoryId,
        });
      }
    });
  }
}
