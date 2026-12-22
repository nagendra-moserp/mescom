import {BaseService} from '../../core/api/BaseService';

export class InstallationService extends BaseService {
  getInstallationsDataForEmployee(
    data: {
      staff_mobileno: string;
      officetype: string;
      Entityid: string;
    },
    type:
      | 'GetHTInstallationsDataForEmployee'
      | 'GetFortyHPInstallationsDataForEmployee',
  ) {
    return this.apiService.post(type, data);
  }
  getFortyHPInstallationsDataForEmployee(data: {
    staff_mobileno: string;
    officetype: string;
    Entityid: string;
  }) {
    return this.apiService.post('GetFortyHPInstallationsDataForEmployee', data);
  }
}
