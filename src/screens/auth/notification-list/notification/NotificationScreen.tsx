import React from 'react';
import {NotificationService} from '../../../../business/api/NotificationService';

import UserContext from '../../../../context/UserContext';
import {BaseScreenComponent} from '../../../../core/components/base-screen/BaseScreenComponent';
import {ScreenDataModel} from '../../../../core/models/BaseScreenModel';
import {ColorTheme} from '../../../../core/theme/Colors';
import {Text, View} from '../../../../core/theme/Themed';

interface notification {
  accountid: string;
  body: string;
  createddate: string;
  id: string;
  isactive: string;
  isread: string;
  mobileno: string;
  title: string;
  type: string;
  createddatestr: string;
}
interface screenDataModel extends ScreenDataModel {
  notification: notification;
}
export class NotificationScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  private notificationService: NotificationService;
  constructor(props: any) {
    const {params} = props.route;
    let notification: any = {};
    // console.log('params', params);
    if (params && params.notification) {
      notification = params.notification;
    }
    super(props, {notification});
    this.notificationService = new NotificationService();
  }

  protected loadData(): Promise<any> {
    return this.setReadNotification();
  }

  protected renderScreen(): React.ReactNode {
    return this.renderNotification();
  }

  private renderNotification(): React.ReactNode {
    const {notification} = this.state.data;
    return (
      <View style={{}}>
        <View
          style={{
            // backgroundColor: 'red',
            position: 'absolute',
            // height: 12,
            top: 0,
            right: 8,
            padding: 10,
          }}>
          <Text
            style={{
              fontWeight: 'bold',
            }}>
            {notification.createddatestr}
          </Text>
        </View>

        <View
          style={{
            // flex: 1,
            paddingHorizontal: 20,
            marginVertical: 40,
          }}>
          <Text
            type="H"
            style={{
              color: ColorTheme.BLUE,
            }}>
            {notification.title}
          </Text>
          <Text
            style={{
              marginVertical: 5,
              fontSize: 15,
              textAlign: 'auto',
            }}>
            {notification.body}
          </Text>
        </View>
      </View>
    );
  }

  private setReadNotification() {
    const {notification} = this.state.data;

    // console.log('setReadNotification', this.props);

    if (notification.isread) {
      return Promise.resolve(notification);
    } else
      return this.notificationService
        .setNotificationAsRead(notification.id)
        .then((response: any) => {
          // console.log('setNotificationAsRead', response);

          return Promise.resolve(notification);
        });
  }
}
