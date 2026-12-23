import React from 'react';

import UserContext from '../../../context/UserContext';
import {Styles} from './TariffScreenStyle';
import I18n from 'i18n-js';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {DataService} from '../../../business/api/DataService';
import {ScrollView} from 'react-native';
import {Icon, Picker, ShadowView, Text, View} from '../../../core/theme/Themed';
import {ColorTheme} from '../../../core/theme/Colors';
import {BaseStyle} from '../../../core/theme/BaseStyle';
import {BaseScreenStyle} from '../../../core/theme/StyledText';
import {Geti18Name} from '../../../i18n/i18n';

interface iTariffPlan {
  tariff_cat_name: string;
  tariff_cat_desc: string;
  tariff_cat_id: number;
}

interface iTariffDetails {
  approvdetails: string;
  approvedyear: string;
  particulars: string;
}

interface screenDataModel extends ScreenDataModel {
  accountId?: string;
  tariffPlans?: number;
  tariffPlan?: iTariffPlan;
  tariffDetails?: Array<iTariffDetails>;
}
export class TariffScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  private tariffPlans: Array<iTariffPlan>;
  constructor(props: any) {
    super(props, {accountId: '', tariffPlan: {} as any});
    this.tariffPlans = [];
    this.dataService = new DataService();
  }
  static contextType = UserContext;

  protected loadDataOnMount(): Promise<any> {
    return this.getCategory().then(() => Promise.resolve());
  }

  protected renderScreen(): React.ReactNode {
    return (
      <ScrollView
        style={Styles.container}
        contentContainerStyle={{flexGrow: 1, paddingBottom: 24}}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}>
        <View style={Styles.controlContainer}>
          <Picker
            labelText={Geti18Name('Tariff Category')}
            addEmptyOption={false}
            enabled={!this.state.inProgress}
            selectedValue={this.state.data.tariffPlan?.tariff_cat_id}
            options={this.tariffPlans}
            labelKey={'tariff_cat_name'}
            valueKey={'tariff_cat_id'}
            onValueChange={tariffId => {
              this.onCategoryChange(tariffId);
            }}></Picker>
        </View>
        <View style={Styles.controlContainer}>
          <Text type={'L'} style={{marginVertical: 5}}>
            {Geti18Name('Tariff_Screen.Tariff Description')}
          </Text>
          <ShadowView
            style={{
              padding: 5,
              minHeight: 40,
              justifyContent: 'center',
            }}>
            <Text>{this.state.data.tariffPlan?.tariff_cat_desc}</Text>
          </ShadowView>
        </View>
        {this.renderTariff()}
      </ScrollView>
    );
  }

  private renderTariff(): React.ReactNode {
    if (
      this.state.data.tariffDetails &&
      this.state.data.tariffDetails?.length > 0
    ) {
      return (
        <React.Fragment>
          <View
            style={{
              width: '95%',
              marginVertical: 20,
              alignSelf: 'center',
            }}>
            <View
              style={{
                paddingHorizontal: 10,
                alignItems: 'center',
                flexDirection: 'row',
                minHeight: 40,
                backgroundColor: ColorTheme.BLUE,
                borderTopLeftRadius: 6,
                borderTopRightRadius: 6,
              }}>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text type={'H'} style={{color: ColorTheme.WHITE}}>
                  {Geti18Name('Tariff_Screen.Particulars')}
                </Text>
              </View>
              <View style={{flex: 1, alignItems: 'center'}}>
                <Text type={'H'} style={{color: ColorTheme.WHITE}}>
                  {Geti18Name('Tariff')}
                </Text>
              </View>
            </View>
            <ShadowView
              borderRadius={0}
              style={[
                {
                  flexGrow: 1,
                  flexDirection: 'column',
                  borderBottomLeftRadius: 6,
                  borderBottomRightRadius: 6,
                  ...BaseStyle.DataView,
                  marginVertical: 0,
                },
              ]}>
              {(this.state.data.tariffDetails as Array<iTariffDetails>).map(
                (item, index) => {
                  const year = Number(item.approvedyear);
                  const financialYear = /^\d{4}$/.test(item.approvedyear) &&
                    Number.isFinite(year)
                    ? `FY ${year}-${String((year + 1) % 100).padStart(2, '0')}`
                    : item.approvedyear;
                  return (
                    <View
                      key={index}
                      style={{
                        minHeight: 40,
                        flexDirection: 'row',
                        ...BaseStyle.BaseCenterAlignment,
                        marginLeft: 10,
                        borderBottomWidth:
                          !!this.state.data.tariffDetails &&
                          index == this.state.data.tariffDetails?.length - 1
                            ? 0
                            : 0.5,
                        borderBottomColor: ColorTheme.GRAY_LIGHT,
                      }}>
                      <View
                        style={{
                          flex: 1,
                          justifyContent: 'center',
                        }}>
                        <Text type="T">
                          {item.particulars} ({financialYear})
                        </Text>
                      </View>
                      <View
                        style={{
                          flex: 1,
                          ...BaseStyle.BaseCenterAlignment,
                        }}>
                        <Text>{item.approvdetails}</Text>
                      </View>
                    </View>
                  );
                },
              )}
            </ShadowView>
          </View>
        </React.Fragment>
      );
    } else {
      return this.renderEmptyTariffDetails();
    }
  }

  private renderEmptyTariffDetails(): React.ReactNode {
    return (
      <ShadowView
        style={{
          height: 80,
          ...BaseScreenStyle.BaseCenterAlignment,
          width: '95%',
          margin: 10,
          borderRadius: 6,
          padding: 10,
        }}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          <Icon
            type="MaterialCommunityIcons"
            name={'alert-circle-outline'}
            color={ColorTheme.GRAY_DARK}
            size={15}
          />
          <Text style={{marginLeft: 5}}>No tariff plans available</Text>
        </View>
      </ShadowView>
    );
  }

  private onCategoryChange(tariff_cat_id: React.ReactText) {
    const item = this.tariffPlans.find(
      item => item.tariff_cat_id == tariff_cat_id,
    );
    this.updateStateData({tariffPlan: item});
    this.getSubCategory(item as iTariffPlan).then(() => {});
  }

  private getCategory() {
    return this.dataService.getTariffPlans().then((response: any) => {
      // console.log('getTariffPlans', response)
      if (response && response.TariffCatg) {
        this.tariffPlans = response.TariffCatg as any;
        this.updateStateData({tariffPlan: response.TariffCatg[0]});
        return this.getSubCategory(response.TariffCatg[0]);
      }
    });
  }

  private getSubCategory(tariffPlan: iTariffPlan) {
    this.setState({inProgress: true});
    return this.dataService
      .getTariffPlanDetails(tariffPlan.tariff_cat_id)
      .then((subCategoryResponse: any) => {
        // console.log('subCategoryResponse', subCategoryResponse)
        if (subCategoryResponse && subCategoryResponse.Tariffdetails) {
          this.updateStateData({
            tariffDetails: subCategoryResponse.Tariffdetails,
          });
          this.setState({inProgress: false});
        }
      });
  }
}
