import {Alert, FlatList, Linking} from 'react-native';
import React from 'react';

import {Styles} from './MoreScreenStyle';
import {GetHeaderStyle} from '../../../navigation/NavigationUtilityFunctions';
import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {DataService} from '../../../business/api/DataService';
import {Icon, Text, TouchableOpacity, View} from '../../../core/theme/Themed';
import {Contact} from '../../../core/constants/AppConstants';
import {Geti18Name} from '../../../i18n/i18n';
import {openComposer} from 'react-native-email-link';

interface screenDataModel extends ScreenDataModel {}
export class MoreScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;
  flatList: any;
  constructor(props: any) {
    super(props);
    this.dataService = new DataService();
  }

  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  static navigationOptions = ({navigation, route}: any) => ({
    ...GetHeaderStyle(navigation, route, true, Geti18Name('More Options')),
    // ...GetBottomTabScreenHeaderStyle(navigation, route),
  });

  private optionList = [
    {
      name: Geti18Name('Tariff'),
      description: Geti18Name('Tariff_Screen.Available Tariff'),
      icon: (
        <Icon
          type="MaterialIcons"
          name="event-note"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'TariffScreen',
    },
    {
      name: Geti18Name('Energy Charges Calculator'),
      description: Geti18Name('Calculate Energy Charges for Tariff'),
      icon: (
        <Icon
          type="Entypo"
          name="calculator"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'EnergyChargesScreen',
    },
    {
      name: Geti18Name('Power Consumption Calculator'),
      description: Geti18Name('Estimate Consumption'),
      icon: (
        <Icon
          type="Entypo"
          name="calculator"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'PowerConsumptionCalculatorScreen',
    },
    {
      name: Geti18Name('MESCOM_Offices_Screen.MESCOM Offices'),
      description: Geti18Name('MESCOM_Offices_Screen.MESCOM Offices'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="office-building"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'MESCOMOfficeScreen',
    },
    {
      name: Geti18Name('Government Apps'),
      description: Geti18Name('Find all government apps'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="apps"
          style={Styles.optionNavigationIcon}
        />
      ),
      // stack: 'Shared',
      // navigator: 'WebScreen',
      // navigatorParam: {
      url: Contact.governmentApps,
      // },
    },
    {
      name: Geti18Name('Government Websites'),
      description: Geti18Name('Find all government websites'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="web"
          style={Styles.optionNavigationIcon}
        />
      ),
      // stack: 'Shared',
      // navigator: 'WebScreen',
      // navigatorParam: {
      url: Contact.governmentSites,
      // },
    },
    {
      name: Geti18Name('App Support'),
      description: Geti18Name('Drop us your query'),
      icon: (
        <Icon
          type="Entypo"
          name={'mail-with-circle'}
          style={Styles.optionNavigationIcon}
        />
      ),
      mail: true,
    },
    {
      name: Geti18Name('Facebook'),
      description: Geti18Name('Follow us here'),
      icon: (
        <Icon
          type="Entypo"
          name={'facebook-with-circle'}
          style={Styles.optionNavigationIcon}
        />
      ),
      url: Contact.facebook,
    },
    {
      name: Geti18Name('Twitter'),
      description: Geti18Name('Follow us here'),
      icon: (
        <Icon
          type="Entypo"
          name={'twitter-with-circle'}
          style={Styles.optionNavigationIcon}
        />
      ),
      url: Contact.twitter,
    },
    {
      name: Geti18Name('Youtube'),
      description: Geti18Name('Follow us here'),
      icon: (
        <Icon
          type="Entypo"
          name={'youtube-with-circle'}
          style={Styles.optionNavigationIcon}
        />
      ),
      url: Contact.youtube,
    },
    {
      name: Geti18Name('Projects'),
      description: Geti18Name('View Projects'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="page-next"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'ProjectSchemesScreen',
      navigatorParam: {
        name: Geti18Name('Projects'),
        type: 'GetProjectInfo',
      },
    },
    {
      name: Geti18Name('Schemes'),
      description: Geti18Name('View Schemes'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="page-next"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'ProjectSchemesScreen',
      navigatorParam: {
        name: Geti18Name('Schemes'),
        type: 'GetSchemeInfo',
      },
    },
    // {
    //     name: 'New Connection',
    //     description: 'Get New Connections',
    //     icon: (
    //         <Icon
    //             type="FontAwesome5"
    //             name="plug"
    //             style={Styles.optionNavigationIcon}
    //         />
    //     ),
    // },
    {
      name: Geti18Name('Safety Guidelines'),
      description: Geti18Name('Safety Instructions'),
      icon: (
        <Icon type="Entypo" name="new" style={Styles.optionNavigationIcon} />
      ),
      stack: 'Shared',
      navigator: 'SafetyGuidelinesScreen',
    },
    {
      name: Geti18Name('Service Requests'),
      description: Geti18Name('Guidelines to service instructions'),
      icon: (
        <Icon
          type="Ionicons"
          name="md-information-circle-outline"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'ServiceRequestScreen',
    },
    {
      name: Geti18Name('Energy Saving Tips'),
      description: Geti18Name('Guidelines to save energy'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="book-variant-multiple"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'EnergySavingTipsScreen',
    },

    {
      name: Geti18Name('About Us'),
      description: Geti18Name('Read about us'),
      icon: (
        <Icon
          type="FontAwesome5"
          name="book-reader"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'WebScreen',
      navigatorParam: {
        urlType: 'GetAboutUs',
      },
    },
    {
      name: Geti18Name('Contact Us'),
      description: Geti18Name('Reach us'),
      icon: (
        <Icon
          type="AntDesign"
          name="contacts"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'ContactListScreen',
    },
    {
      name: Geti18Name('Report Theft'),
      description: Geti18Name('Report Theft Incident'),
      icon: (
        <Icon
          type="MaterialIcons"
          name={'report-problem'}
          style={Styles.optionNavigationIcon}
        />
      ),
      screen: 'ReportTheftScreen',
    },
    {
      name: Geti18Name('Submit Meter Reading'),
      description: Geti18Name('Submit Meter Reading'),
      icon: (
        <Icon
          type="MaterialIcons"
          name={'report-problem'}
          style={Styles.optionNavigationIcon}
        />
      ),
      screen: 'SubmitMeterReadingScreen',
    },
    {
      name: Geti18Name(`FAQs`),
      description: Geti18Name('Find your questions'),
      icon: (
        <Icon
          type="MaterialCommunityIcons"
          name="comment-question"
          style={Styles.optionNavigationIcon}
        />
      ),
      stack: 'Shared',
      navigator: 'FrequentlyAskedQuestionsScreen',
    },
  ];

  protected setComponentData(): void {
    this.addBaseMargin = true;
  }

  protected renderScreen(): React.ReactNode {
    return (
      <View style={Styles.container}>
        <View style={Styles.optionsContainer}>
          <FlatList
            data={this.optionList}
            keyExtractor={(item, index) => index.toString()}
            renderItem={({item}) => (
              <TouchableOpacity
                style={Styles.optionContainer}
                onPress={() => this.onMoreNavigate(item as any)}>
                <View style={Styles.optionIcon}>{item.icon}</View>
                <View style={Styles.optionData}>
                  <Text style={Styles.optionHeader}>{item.name}</Text>
                  <Text style={Styles.optionDescription}>
                    {item.description}
                  </Text>
                </View>
                <View style={Styles.optionNavigator}>
                  <Icon
                    type="FontAwesome"
                    name={'angle-right'}
                    style={Styles.optionNavigationIcon}
                  />
                </View>
              </TouchableOpacity>
            )}
          />
        </View>
      </View>
    );
  }

  private onMoreNavigate(screenOption: {
    name: string;
    description?: string;
    icon?: string;
    stack: string;
    navigator: string;
    screen: string;
    url?: string;
    navigatorParam: {
      url: string;
    };
    mail: boolean;
  }) {
    const {
      name,
      stack,
      navigator,
      screen,
      url,
      navigatorParam: navigatorParam,
      mail,
    } = screenOption;
    if (url) {
      Linking.openURL(url).then(() => {});
      return;
    } else if (mail) {
      this.getSupportEmail();
      return;
    } else if (!(stack || navigator || screen)) {
      return;
    } else {
      this.navigateTo(stack ? stack : 'AuthStack', {
        screen: navigator ? navigator : 'MoreNavigator',
        params: {
          screen: screen ? screen : '',
          name,
          ...navigatorParam,
          params: navigatorParam,
        },
      });
    }
  }

  private getSupportEmail() {
    const {defaultAccountNumber, CustomerData} = this.context.user;

    return this.dataService.getSupportEmail().then((response: any) => {
      // console.log('getSupportEmail', response);
      if (!response.error) {
        const body = `Account Id: ${defaultAccountNumber}\nMobile Number: ${CustomerData.phoneno}`;
        const mailTemp =
          `mailto:${response.data[0].email}?subject=Support required for Nanna MESCOM&body=` +
          body;
        // Linking.openURL(mailTemp).then(() => {});
        // Linking.openURL(
        //   'mailto:foo@example.com?cc=?subject=yourSubject&body=yourMessage',
        // ).catch(errro => {
        //   console.log('Linking', errro);
        // });

        openComposer({
          to: response.data[0].email,
          subject: 'Support required for Nanna MESCOM',
          body: '',
        }).catch(errro => {
          // console.log('openComposer', errro);
        });
      } else {
        Alert.alert(Geti18Name('Note'), response.message);
      }
    });
  }
}
