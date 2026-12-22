import {BaseService} from '../../core/api/BaseService';

export class AccountService extends BaseService {
  addAccount(data: {
    accountid: string;
    phonenumber: string;
    relationship: string;
  }) {
    return this.apiService.post('AddAccountNo', data);
  }

  removeAccount(data: {phonenumber: string; accountid: string}) {
    return this.apiService.post('DlinkAccount', data);
  }

  removeAllAccount(phonenumber: string) {
    return this.apiService.post('DelinkAllAccounts', {
      mobileno: phonenumber,
    });
  }

  getAllAccounts(userId: string) {
    return this.apiService.get('GetAccountNo/' + userId);
  }

  getAccountDetails(data: {
    accountid: string;
    rrnumber: string;
    acctype?: string;
  }) {
    return this.apiService.post('GetAccountDetails', data);
  }

  getDashboardDetails(userId: string) {
    return this.apiService.get('GetAllDataOnLoad?userid=' + userId);
  }

  getAmountDetails(data: {
    accountid: string;
    phonenumber?: string;
    acctype?: string;
    googlepushtokenno?: string;
    refresh?: boolean;
  }) {
    return this.apiService.post('GetAmountDetails', data);
  }
  getQuickPayDetails(data: {accountid: string; acctype?: string}) {
    return this.apiService.post('GetQuickPayDetails', data);
  }

  getConsumerDashBoardData(data: {accountid: string; phonenumber?: string}) {
    return this.apiService.post('GetConsumerDashBoardData', data);
  }
  confirmNewAccountIDMapping(data: {
    accountid: string;
    phone?: string;
    connectionid?: string;
    group: boolean;
  }) {
    return this.apiService.post('ConfirmNewAccountIDMapping', data);
  }
}
