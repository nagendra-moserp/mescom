import {BaseService} from '../../core/api/BaseService';

export class MeterReadingService extends BaseService {
  submitMeterReading(request: {
    accountid: string;
    submittedby: string;
    kwh: string;
    kwhphoto: string;
    md: string;
    mdphoto: string;
    pf: string;
    pfphoto: string;
  }) {
    return this.apiService.post('SubmitMeterReading', request);
  }

  getPastMeterReadingList(accountid: string) {
    return this.apiService.get(
      'GetMeterReadingsByAccountId?accountid=' + accountid,
    );
  }

  getPastMeterReadingInformation(meterReadingId: string) {
    return this.apiService.get('GetMeterReadingById?id=' + meterReadingId);
  }

  checkIfMeterReadingDataSubmittedForThisMonth(accountId: string) {
    return this.apiService.get(
      'CheckIfMeterReadingDataSubmittedForThisMonth?accountid=' + accountId,
    );
  }
}
