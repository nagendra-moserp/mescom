import {BaseService} from '../../core/api/BaseService';

export class RegistrationService extends BaseService {
  sendOTP(data: any) {
    return this.apiService.post('LoginSignup', data);
  }
  confirmOTP(data: any) {
    return this.apiService.post('OtpVerification', data);
  }
}
