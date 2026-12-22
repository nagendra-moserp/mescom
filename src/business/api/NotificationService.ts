import {BaseService} from '../../core/api/BaseService';

export class NotificationService extends BaseService {
  getUserNotifications(mobileNumber: string, accountNumber: string) {
    return this.apiService.get(
      `GetUserNotifications?mobileno=${mobileNumber}&accountid=${accountNumber}`,
    );
  }

  setNotificationAsRead(notificationid: string) {
    return this.apiService.post(
      'SetNotificationAsRead?notificationid=' + notificationid,
    );
  }
}
