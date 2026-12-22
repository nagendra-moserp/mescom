import {BaseService} from '../../core/api/BaseService';

export class PaymentService extends BaseService {
  getPastPayments(accountid: string) {
    return this.apiService.get('PaymentReceiptPdf?accountid=' + accountid);
  }
  getPastGroupPayments(mobileno: string) {
    return this.apiService.get('GetPastGroupPayments?mobileno=' + mobileno);
  }
  getGroupPaymentInformation(mobileno: string) {
    return this.apiService.post(
      'GetGroupPaymentInformation?mobileno=' + mobileno,
      {},
    );
  }
}
