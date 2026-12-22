import React from 'react';
import {Alert, Linking, Platform} from 'react-native';

import {Styles} from './SearchAccountScreenStyle';
import UserContext from '../../../../../context/UserContext';
import {
  ControlErrorModel,
  ScreenDataModel,
} from '../../../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../../../core/components/base-screen/BaseScreenComponent';
import {AccountService} from '../../../../../business/api/AccountService';
import {TouchableOpacityButton, View} from '../../../../../core/theme/Themed';
import {Contact} from '../../../../../core/constants/AppConstants';
import {FieldValidator} from '../../../../../core/utility/Validator';
import {LabelTextInputRef} from '../../../../../core/theme/LabelTextInput';
import {ERROR_MESSAGE} from '../../../../../business/constants/ErrorMessages';
import {Geti18Name} from '../../../../../i18n/i18n';
import {
  GetEmployeeBottomTabScreenHeaderStyle,
  GetEmployeeStackOptions,
} from '../../../../../navigation/NavigationUtilityFunctions';
import {HeaderComponent} from '../../../../../business/components/header/header';
import RNExitApp from 'react-native-exit-app';

interface screenDataModel extends ScreenDataModel {
  errors?: {[key: string]: ControlErrorModel};
  RAPDRP?: string;
}
export class SearchAccountScreen extends BaseScreenComponent<screenDataModel> {
  private accountService: AccountService;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetEmployeeStackOptions(
      navigation,
      false,
      Geti18Name('Search Account'),
      undefined,
      true,
    ),
    ...GetEmployeeBottomTabScreenHeaderStyle(navigation, route),
  });

  constructor(props: any) {
    super(props, {
      RAPDRP: '',
      errors: {} as any,
    });
    this.accountService = new AccountService();
  }
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  protected setupData(): void {
    this.setFieldValidators();
    super.setupData();
  }

  protected renderScreen(): React.ReactNode {
    return (
      <React.Fragment>
        <HeaderComponent
          leftHeader={Geti18Name('Search Account')}
          navigation={this.props.navigation}></HeaderComponent>
        <View style={Styles.container}>
          <View style={Styles.accountContainer}>
            <LabelTextInputRef
              maxLength={15}
              label={Geti18Name('Account ID')}
              error={this.state.data.errors?.RAPDRP}
              keyboardType={'numeric'}
              value={this.state.data.RAPDRP}
              onChangeText={RAPDRP => {
                let errors = this.state.data.errors as any;
                errors['RAPDRP'] = FieldValidator(
                  null,
                  RAPDRP,
                  errors?.RAPDRP.optional,
                  'Account ID',
                );
                this.updateStateData({
                  errors: errors,
                });
                this.updateStateData({RAPDRP});
              }}></LabelTextInputRef>
          </View>
          <View style={Styles.buttonContainer}>
            <TouchableOpacityButton
              disabled={this.isControlInvalid() || this.state.inProgress}
              inProgress={this.state.inProgress}
              text={Geti18Name('Continue')}
              onPress={() => this.searchAccount()}></TouchableOpacityButton>
          </View>
        </View>
      </React.Fragment>
    );
  }

  private setFieldValidators(): void {
    let errors = {} as any;
    errors['RAPDRP'] = {
      valid: true,
      optional: false,
      emptyValidatorField: 'RAPDRP',
    };
    this.updateStateData({errors});
  }

  private searchAccount() {
    this.setState({inProgress: true});
    const accountid = this.state.data.RAPDRP as string;
    const request = {
      accountid,
      accType: accountid.length === 10 ? 'RAPDRP' : 'NON-RAPDRP',
    };

    return this.accountService
      .getAmountDetails(request)
      .then((response: any) => {
        // console.log('getAmountDetails', response);
        this.setState({inProgress: false});
        if (response.error) {
          if (response.status_code == 409) {
            Alert.alert(Geti18Name('Note'), response.message, [
              {
                text: Geti18Name('Exit'),
                onPress: () => {
                  const getStoreUrl =
                    Platform.OS == 'ios'
                      ? Contact.iosAppLink
                      : Contact.androidAppLink;

                  Linking.openURL(getStoreUrl).then(() => {
                    RNExitApp.exitApp();
                  });
                },
              },
            ]);
          } else {
            Alert.alert('Note', ERROR_MESSAGE.NO_ACC_FOUND_ERROR, [
              {
                text: 'CANCEL',
                onPress: () => {
                  this.props.navigation.goBack();
                },
                style: 'cancel',
              },
              {
                text: 'Try Again',
                onPress: () => {
                  this.updateStateData({
                    RAPDRP: '',
                  });
                },
              },
            ]);
          }
        } else {
          this.navigateTo('AuthStack', {
            screen: 'HomeNavigator',
            params: {
              screen: 'ViewAccountScreen',
              params: {
                accountInfo: response,
                searchResultView: true,
                name: Geti18Name('View Account'),
              },
            },
          });
        }
      });
  }

  private isControlInvalid(): boolean {
    return !this.state.data.RAPDRP?.length;
  }
}
