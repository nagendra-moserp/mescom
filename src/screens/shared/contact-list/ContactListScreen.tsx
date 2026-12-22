import React from 'react';
import {Linking} from 'react-native';
import {ScrollView} from 'react-native-gesture-handler';
import {DataService} from '../../../business/api/DataService';
import {BaseScreenComponentOnMount} from '../../../core/components/base-screen/BaseScreenComponentOnMount';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../core/theme/Colors';
import {Text, TouchableOpacity, View} from '../../../core/theme/Themed';

import {Styles} from './ContactListScreenStyle';

interface Contact {
  id: number;
  isactive: boolean;
  type: string;
  url: string;
}
interface screenDataModel extends ScreenDataModel {
  name?: string;
  type?: string;
  contacts?: Array<Contact>;
}
export class ContactListScreen extends BaseScreenComponentOnMount<screenDataModel> {
  private dataService: DataService;

  constructor(props: any) {
    const {type, name} = props.route.params;

    super(props, {type, name});
    this.dataService = new DataService();
  }

  protected loadDataOnMount(): Promise<any> {
    return this.getContactList();
  }

  protected renderScreen(): React.ReactNode {
    const {contacts} = this.state.data;

    return (
      <ScrollView>
        {contacts &&
          contacts.map((item, index) => (
            <View
              key={index}
              style={{
                marginTop: 5,
              }}>
              {this.renderContact(item, index)}
            </View>
          ))}
        {!contacts ||
          (!contacts.length && (
            <View style={Styles.emptyConatiner}>
              <Text type="L">Nothing to show up</Text>
            </View>
          ))}
      </ScrollView>
    );
  }

  private renderContact(contact: Contact, index: number) {
    return (
      <View style={Styles.schemeContainer}>
        <TouchableOpacity onPress={() => this.onSelect(contact)}>
          <View>
            <Text type="L" style={{color: ColorTheme.WHITE}}>
              {contact.type}
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    );
  }

  private onSelect(contact: Contact) {
    {
      // this.navigateTo('Shared', {
      //   screen: 'WebScreen',
      //   params: {...contact, name: contact.type},
      // });
      Linking.openURL(contact.url);
    }
  }

  private getContactList() {
    return this.dataService.getContactList().then((response: any) => {
      // console.log('getContactList', response);
      if (response) {
        this.updateStateData({
          contacts: response.data,
        });
      }
    });
  }
}
