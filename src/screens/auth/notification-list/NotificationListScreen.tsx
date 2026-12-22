import React from 'react';

import {Styles} from './NotificationListScreenStyle';
import UserContext from '../../../context/UserContext';
import {ScreenDataModel} from '../../../core/models/BaseScreenModel';
import {BaseScreenComponent} from '../../../core/components/base-screen/BaseScreenComponent';
import {NotificationService} from '../../../business/api/NotificationService';
import {
  Icon,
  ShadowView,
  Text,
  TouchableOpacity,
  View,
} from '../../../core/theme/Themed';
import {ScrollView} from 'react-native';
import {BaseScreenStyle} from '../../../core/theme/StyledText';
import {ColorTheme} from '../../../core/theme/Colors';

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
    notifications: Array<notification>;
}
export class NotificationListScreen extends BaseScreenComponent<screenDataModel> {
  static contextType = UserContext;
  declare context: React.ContextType<typeof UserContext>;

  private notificationService: NotificationService;
  constructor(props: any) {
    const {params} = props.route;
    let notifications = [];
    if (params && params.notifications) {
      notifications = params.notifications;
    }
    super(props, {notifications});
    this.notificationService = new NotificationService();
  }

    protected loadData(): Promise<any> {
        return this.getUserNotification();
    }

    protected renderScreen(): React.ReactNode {
        return this.renderNotificationList();
    }

    private renderNotificationList(): React.ReactNode {
        const { notifications } = this.state.data;

        return (
            <View style={Styles.container}>
                {notifications && notifications.length ? (
                    <ScrollView style={{ flex: 1, width: '100%' }}>
                        {notifications.map((item: any, index) => (
                            <View key={index} style={{ width: '100%' }}>
                                {this.renderNotification(item)}
                            </View>
                        ))}
                    </ScrollView>
                ) : (
                    this.renderEmptyNotification()
                )}
            </View>
        );
    }

    private renderNotification(item: notification): React.ReactNode {
        return (
            <ShadowView
                style={{
                    flex: 1,
                    flexDirection: 'column',
                    marginHorizontal: 10,
                    marginTop: 5,
                    minHeight: 80,
                    marginBottom: 10,
                }}
            >
                <TouchableOpacity onPress={() => this.onNotification(item)}>
                    <View
                        style={{
                            flex: 1,
                            minHeight: 20,
                            paddingHorizontal: 5,
                            paddingTop: 10,
                            elevation: 5,
                            paddingBottom: 25,
                            marginBottom: 10,
                        }}
                    >
                        <View
                            style={{
                                // backgroundColor: 'red',
                                position: 'absolute',
                                // height: 12,
                                bottom: 0,
                                right: 8,
                            }}
                        >
                            <Text
                                style={{
                                    fontSize: 12,
                                    fontWeight: 'bold',
                                }}
                            >
                                {item.createddatestr}
                            </Text>
                        </View>
                        {!item.isread && (
                            <View
                                style={{
                                    position: 'absolute',
                                    top: 8,
                                    left: 0,
                                    // backgroundColor: 'red',
                                }}
                            >
                                <Icon type="Entypo" name="dot-single" />
                            </View>
                        )}
                        <View
                            style={{
                                flex: 1,
                                paddingHorizontal: 15,
                            }}
                        >
                            <Text
                                style={{
                                    fontWeight: 'bold',
                                    color: ColorTheme.BLUE,
                                }}
                            >
                                {item.title.substring(0, 300)}
                            </Text>
                            <Text style={{}}>
                                {item.body.substring(0, 100) + '...'}
                            </Text>
                        </View>
                    </View>
                </TouchableOpacity>
            </ShadowView>
        );
    }

    private renderEmptyNotification(): React.ReactNode {
        return (
            <ShadowView
                style={{
                    height: 80,
                    ...BaseScreenStyle.BaseCenterAlignment,
                    width: '95%',
                    margin: 10,
                    borderRadius: 6,
                    padding: 10,
                }}
            >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Icon
                        type="MaterialCommunityIcons"
                        name={'alert-circle-outline'}
                        color={ColorTheme.GRAY_DARK}
                        size={15}
                    />
                    <Text style={{ marginLeft: 5 }}>Nothing to show up</Text>
                </View>
            </ShadowView>
        );
    }

    private onNotification(notification: notification) {
        this.navigateTo('NotificationScreen', {
            notification: notification,
        });
    }

    private getUserNotification() {
        const { CustomerData, defaultAccountNumber } = this.context.user;
        return this.notificationService
            .getUserNotifications(CustomerData.phoneno, defaultAccountNumber)
            .then((response: any) => {
                // console.log('getUserNotifications', response);
                this.updateStateData({
                    notifications: response.Notifications,
                });
            });
    }
}
