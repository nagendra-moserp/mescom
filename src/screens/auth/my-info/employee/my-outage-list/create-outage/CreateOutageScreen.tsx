import I18n from 'i18n-js';
import React from 'react';
import {Alert, SafeAreaView, ScrollView} from 'react-native';
import {OutageService} from '../../../../../../business/api/OutageService';
import UserContext from '../../../../../../context/UserContext';
import {BaseScreenComponent} from '../../../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../../../core/theme/Colors';
import {DateTimePickerInputRef} from '../../../../../../core/theme/DateTimePicker';
import {LabelTextInputRef} from '../../../../../../core/theme/LabelTextInput';
import {
  TouchableOpacityButton,
  View,
  Picker,
} from '../../../../../../core/theme/Themed';
import {FieldValidator} from '../../../../../../core/utility/Validator';
import {Geti18Name} from '../../../../../../i18n/i18n';

import {Styles} from './CreateOutageScreenStyle';

interface screenDataModel extends ScreenDataModel {
  selectedDate?: Date;
  errors?: {};
  area?: string;
  startDate?: Date;
  startTime?: Date;
  endTime?: Date;
  endDate?: Date;
  equipmentTypes?: Array<{code: string; name: string}>;
  types?: Array<{code: string; name: string}>;
  reasons?: Array<{reason: string}>;
  substations?: Array<{substation: string}>;
  feeders?: Array<{
    feeder_name: string;
    feeder_code: string;
    areas_covered: string;
  }>;
  feederCode?: string;
  substation?: string;
  sections?: string;
  sectionCode?: string;
  reason?: string;
  outageType?: string;
  equipmentType?: string;
  dtcName?: string;
  mainArea?: string;
  areaAffected?: string;
}

export class CreateOutageScreen extends BaseScreenComponent<screenDataModel> {
  private outageService: OutageService;
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  constructor(props: any) {
    super(props, {selectedDate: new Date()});
    this.outageService = new OutageService();
    this.isEmployee = true;
  }

  protected loadData(): Promise<any> {
    this.setFieldValidators();
    return Promise.all([
      this.getOutageEquipmentTypes().catch(() => null),
      this.getOutageReasons().catch(() => null),
      this.getOutageTypes().catch(() => null),
      this.getSubstationsBySubdivision().catch(() => null),
      this.getSectionsByEntityId().catch(() => null),
    ])
      .then((values: any) => {
        this.updateStateData({
          equipmentTypes: values?.[0]?.equipmenttypes || [],
          reasons: values?.[1]?.reasons || [],
          types: values?.[2]?.types || [],
        });
      })
      .catch(() => {});
  }

  protected renderScreen(): React.ReactNode {
    return (
      <SafeAreaView style={Styles.container}>
        <ScrollView style={Styles.container}>
          <View style={Styles.controlContainer}>
            <Picker
              labelText={'Outage Type'}
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              error={(this.state.data.errors as any).outageType}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.outageType}
              options={this.state.data.types as any}
              labelKey="name"
              valueKey="code"
              onValueChange={outageType => {
                let errors = this.state.data.errors as any;
                errors['outageType'] = FieldValidator(
                  null,
                  outageType as string,
                  errors?.outageType.optional,
                  'Outage Type',
                );
                this.updateStateData({errors: errors});
                this.updateStateData({
                  outageType: outageType as string,
                });
              }}></Picker>
          </View>
          <View style={Styles.controlContainer}>
            <Picker
              labelText={'Reason'}
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              error={(this.state.data.errors as any).reason}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.reason}
              options={this.state.data.reasons as any}
              labelKey="reason"
              valueKey="reason"
              onValueChange={reason => {
                let errors = this.state.data.errors as any;
                errors['reason'] = FieldValidator(
                  null,
                  reason as string,
                  errors?.reason.optional,
                  'Reason',
                );
                this.updateStateData({errors: errors});
                this.updateStateData({
                  reason: reason as string,
                });
              }}></Picker>
          </View>

          <View style={Styles.dateContainer}>
            <View style={Styles.dateTimeContainer}>
              <DateTimePickerInputRef
                label="Start Date"
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                mode={'date'}
                value={this.state.data.startDate as any}
                onChange={(event, startDate) => {
                  let errors = this.state.data.errors as any;
                  errors['startDate'] = FieldValidator(
                    null,
                    startDate?.toLocaleString() as string,
                    errors?.startDate.optional,
                    'Start Date',
                  );
                  this.updateStateData({errors: errors});
                  // console.log('startDate', startDate);
                  this.updateStateData({
                    startDate: startDate as any,
                  });
                }}
              />
            </View>
            <View style={[Styles.dateTimeContainer, {flex: 1}]}>
              <DateTimePickerInputRef
                label="Start Time"
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                mode={'time'}
                value={this.state.data.startTime as any}
                onChange={(event, startTime) => {
                  let errors = this.state.data.errors as any;
                  errors['startTime'] = FieldValidator(
                    null,
                    startTime?.toLocaleString() as string,
                    errors?.startTime.optional,
                    'Start Time',
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({
                    startTime: startTime as any,
                  });
                }}
              />
            </View>
          </View>

          <View style={Styles.dateContainer}>
            <View style={Styles.dateTimeContainer}>
              <DateTimePickerInputRef
                label="End Date"
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                mode={'date'}
                value={this.state.data.endDate as any}
                onChange={(event, endDate) => {
                  let errors = this.state.data.errors as any;
                  errors['endDate'] = FieldValidator(
                    null,
                    endDate?.toLocaleString() as string,
                    errors?.endDate.optional,
                    'End Date',
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({
                    endDate: endDate as any,
                  });
                }}
              />
            </View>
            <View style={[Styles.dateTimeContainer, {flex: 1}]}>
              <DateTimePickerInputRef
                label="End Time"
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                mode={'time'}
                value={this.state.data.endTime as any}
                onChange={(event, endTime) => {
                  let errors = this.state.data.errors as any;
                  errors['endTime'] = FieldValidator(
                    null,
                    endTime?.toLocaleString() as string,
                    errors?.endTime.optional,
                    'End Time',
                  );
                  this.updateStateData({errors: errors});
                  this.updateStateData({
                    endTime: endTime as any,
                  });
                }}
              />
            </View>
          </View>

          <View style={Styles.controlContainer}>
            <Picker
              labelText={'Equipment Type'}
              lightColor={ColorTheme.WHITE}
              darkColor={ColorTheme.WHITE}
              error={(this.state.data.errors as any).equipmentType}
              enabled={!this.state.inProgress}
              selectedValue={this.state.data.equipmentType}
              options={this.state.data.equipmentTypes as any}
              labelKey="name"
              valueKey="code"
              onValueChange={equipmentType => {
                let errors = this.state.data.errors as any;
                errors['equipmentType'] = FieldValidator(
                  null,
                  equipmentType as string,
                  errors?.equipmentType.optional,
                  'Equipment Type',
                );
                this.updateStateData({
                  equipmentType: equipmentType as string,
                  mainArea: '',
                  feederCode: '',
                  areaAffected: '',
                  dtcName: '',
                  errors: errors,
                });
              }}></Picker>
          </View>
          {this.context.user.employeeData.officetype == 5 && (
            <React.Fragment>
              <View style={Styles.controlContainer}>
                <Picker
                  labelText={'Section'}
                  lightColor={ColorTheme.WHITE}
                  darkColor={ColorTheme.WHITE}
                  enabled={!this.state.inProgress}
                  addEmptyOption={false}
                  selectedValue={this.state.data.sectionCode}
                  options={this.state.data.sections as any}
                  labelKey="entity_name"
                  valueKey="entity_id"
                  onValueChange={sectionCode => {
                    this.updateStateData({
                      sectionCode: sectionCode as string,
                    });
                  }}></Picker>
              </View>
            </React.Fragment>
          )}
          {this.state.data.equipmentType == 'F' && (
            <React.Fragment>
              <View style={Styles.controlContainer}>
                <Picker
                  labelText={'Substation'}
                  lightColor={ColorTheme.WHITE}
                  darkColor={ColorTheme.WHITE}
                  error={(this.state.data.errors as any).substation}
                  enabled={!this.state.inProgress}
                  selectedValue={this.state.data.substation}
                  options={this.state.data.substations as any}
                  addEmptyOption={false}
                  labelKey="substation"
                  valueKey="substation"
                  onValueChange={substation => {
                    this.updateStateData({
                      substation: substation as string,
                    });
                    this.getFeederDetailsBySubdivisionAndSubstation(
                      substation as string,
                    );
                  }}></Picker>
              </View>
              <View style={Styles.controlContainer}>
                <Picker
                  labelText={'Feeders'}
                  lightColor={ColorTheme.WHITE}
                  darkColor={ColorTheme.WHITE}
                  error={(this.state.data.errors as any).feederCode}
                  enabled={!this.state.inProgress}
                  selectedValue={this.state.data.feederCode}
                  options={this.state.data.feeders as any}
                  labelKey="feeder_name"
                  valueKey="feeder_code"
                  onValueChange={feederCode => {
                    this.updateStateData({
                      feederCode: feederCode as string,
                      areaAffected:
                        this.state.data.feeders?.find(
                          item => item.feeder_code == feederCode,
                        )?.areas_covered || '',
                    });
                  }}></Picker>
              </View>
            </React.Fragment>
          )}

          {this.state.data.equipmentType == 'TC' && (
            <View style={Styles.controlContainer}>
              <LabelTextInputRef
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                onChangeText={dtcName => {
                  this.updateStateData({dtcName});
                }}
                style={{textAlignVertical: 'top'}}
                value={this.state.data.dtcName}
                label={'DTC Name'}
                multiline={true}></LabelTextInputRef>
            </View>
          )}

          {this.state.data.equipmentType == 'S' && (
            <View style={Styles.controlContainer}>
              <LabelTextInputRef
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                onChangeText={mainArea => {
                  this.updateStateData({mainArea});
                }}
                style={{textAlignVertical: 'top'}}
                value={this.state.data.mainArea}
                label={'Main Area'}
                multiline={true}></LabelTextInputRef>
            </View>
          )}

          {this.state.data.equipmentType == 'F' && (
            <View style={Styles.controlContainer}>
              <LabelTextInputRef
                lightColor={ColorTheme.WHITE}
                darkColor={ColorTheme.WHITE}
                // onChangeText={(areaAffected) => {
                //     this.updateStateData({ areaAffected });
                // }}
                editable={false}
                style={{
                  textAlignVertical: 'top',
                }}
                value={this.state.data.areaAffected}
                label={'Area Affected'}
                multiline={true}></LabelTextInputRef>
            </View>
          )}

          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              text="Create Outage"
              disabled={
                this.state.inProgress
                // !this.validateErrorData().valid
              }
              inProgress={this.state.inProgress}
              onPress={() => this.onCreateOutage()}></TouchableOpacityButton>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  private validateErrorData(): {valid: boolean; message: string} {
    let validator: {
      valid: boolean;
      message: string;
      optional?: boolean;
      emptyValidatorField?: boolean;
      pattern?: boolean;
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
            validator.emptyValidatorField as any,
          ) as any;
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

  private setFieldValidators(): void {
    let errors = {} as any;
    errors['outageType'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Outage Type',
    };

    errors['reason'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Reason',
    };
    errors['startDate'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Start Date',
    };
    errors['startTime'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Start Time',
    };
    errors['endDate'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'End Date',
    };
    errors['endTime'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'End Time',
    };
    errors['equipmentType'] = {
      valid: false,
      optional: false,
      emptyValidatorField: 'Equipment Type',
    };

    this.updateStateData({errors});
  }

  private getOutageTypes() {
    return this.outageService.getOutageTypes();
  }

  private getOutageReasons() {
    return this.outageService.getOutageReasons();
  }

  private getOutageEquipmentTypes() {
    return this.outageService.getOutageEquipmentTypes();
  }

  private getSubstationsBySubdivision() {
    return this.outageService
      .getSubstationsBySubdivision(this.context.user.employeeData.sdo_code)
      .then((response: any) => {
        // console.log('getSubstationsBySubdivision', response);
        if (response.substations && response.substations.length) {
          this.updateStateData({
            substations: response.substations,
            substation: response.substations[0].substation,
          });
          return this.getFeederDetailsBySubdivisionAndSubstation(
            response.substations[0].substation,
          );
        }
      });
  }

  private getSectionsByEntityId() {
    let response: Promise<any>;
    let substationOfficer = this.context.user.employeeData.officetype == 5;
    if (substationOfficer) {
      response = this.outageService
        .getSectionsByEntityId(this.context.user.employeeData.Entityid)
        .then((response: any) => {
          // console.log('getSectionsByEntityId', response);
          this.updateStateData({
            sections: response.data,
            sectionCode: response.data[0].entity_id,
          });
        });
    } else {
      response = Promise.resolve([]);
    }
    return response;
  }

  private getFeederDetailsBySubdivisionAndSubstation(subStation: string) {
    return this.outageService
      .getFeederDetailsBySubdivisionAndSubstation(
        this.context.user.employeeData.sdo_code,
        subStation,
      )
      .then((response: any) => {
        this.updateStateData({
          feeders: response?.feeders || [],
          areaAffected: '',
        });
      })
      .catch(() => {});
  }

  private onCreateOutage() {
    const validator = this.validateErrorData();
    if (!validator.valid) {
      Alert.alert(Geti18Name('Note'), validator.message);
    } else {
      let {
        outageType,
        reason,
        startDate,
        startTime,
        endDate,
        endTime,
        equipmentType,
        dtcName,
        mainArea,
        areaAffected,
        feederCode,
        sectionCode,
      } = this.state.data;
      if (equipmentType == 'TC' && !dtcName) {
        Alert.alert(Geti18Name('Note'), 'Please enter DTC Name');
        return;
      } else if (equipmentType == 'S' && !mainArea) {
        Alert.alert(Geti18Name('Note'), 'Please enter Main Area');
        return;
      } else if (equipmentType == 'F' && !feederCode) {
        Alert.alert(Geti18Name('Note'), 'Please select Feeder');
        return;
      } else if (!sectionCode) {
        if (this.context.user.employeeData.officetype == 5) {
          Alert.alert(Geti18Name('Note'), 'Please select Section');
          return;
        } else {
          sectionCode = this.context.user.employeeData.section_code;
        }
      }

      startDate = this.getFormattedDateTime(
        startDate as Date,
        startTime as Date,
      ) as any;
      endDate = this.getFormattedDateTime(
        endDate as Date,
        endTime as Date,
      ) as any;

      const request = {
        sdo_code: this.context.user.employeeData.sdo_code,
        section_code: sectionCode,
        outage_type: outageType,
        outage_from: startDate,
        outage_to: endDate,
        equipment_type: equipmentType,
        feeder_id: feederCode,
        dtc_name: dtcName,
        main_area: mainArea,
        area_affected: areaAffected,
        outage_reason: reason,
        informed_by: this.context.user.CustomerData.phoneno + '_App',
        createdby: 10,
      };

      this.setState({inProgress: true});
      this.outageService
        .setPowerOutage(request as any)
        .then((response: any) => {
          // console.log('setPowerOutage request', request);
          // console.log('setPowerOutage response', response);
          this.setState({inProgress: false});
          {
            if (!response.error) {
              Alert.alert(Geti18Name('Note'), 'Successfully outage created');
            } else {
              Alert.alert(Geti18Name('Note'), response.message);
            }
            this.props.navigation.goBack();
          }
        });
    }
  }

  //return string YYYY-MM-DD HH:MM:SS
  private getFormattedDateTime(date: Date, time: Date): string {
    var year = date.getFullYear();
    var day = date.getDate();
    var month = date.getMonth() + 1;
    const hours = time.getHours();
    const minutes = time.getMinutes();
    return (
      year +
      '-' +
      month.toString().padStart(2, '0') +
      '-' +
      day.toString().padStart(2, '0') +
      ' ' +
      hours.toString().padStart(2, '0') +
      ':' +
      minutes.toString().padStart(2, '0') +
      ':00'
    );
  }
}
