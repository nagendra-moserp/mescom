import {BaseService} from '../../core/api/BaseService';

export class BillService extends BaseService {
  getBillDetails(data: {
    billNumber: string;
    phoneNumber: string;
    accountId: string;
  }) {
    return this.apiService.post('GetBillDetails', {
      billno: data.billNumber,
      phonenumber: data.phoneNumber,
      accountid: data.accountId,
    });
  }

  getPaymentetails(accountId: string, date: string, amount: string) {
    return this.apiService.get(
      `GetPaymentDetailsByAccIdAndDate?accountid=${accountId}&date=${date}&amount=${amount}`,
    );
  }

  getPastBills(accountId: string) {
    return this.apiService.get(`GetPastBills?accountid=${accountId}`);
  }

  getPastGroupPayBills(accountId: string) {
    return this.apiService.get(`GetPastGroupPayBills?accountid=${accountId}`);
  }
}
