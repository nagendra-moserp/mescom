import {BaseService} from '../../core/api/BaseService';

export class ProfileService extends BaseService {
  getProfileByMob(data: {mobileno: string}) {
    return this.apiService.post('GetProfileByMob', data);
  }

  updateProfile(data: {
    mobileno: string;
    name: string;
    emailid: string;
    address: string;
    gender: string;
    dob: string;
    aadhar: string;
    familyid: string;
  }) {
    return this.apiService.post('UpdateProfileByMob', data);
  }

  updateEmployeeName(staffMobileNumber: string, staffName: string) {
    return this.apiService.get(
      `UpdateEmployeeName?staffmobileno=${staffMobileNumber}&staffname=${staffName}`,
    );
  }
}
