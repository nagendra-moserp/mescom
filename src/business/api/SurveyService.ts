import {BaseService} from '../../core/api/BaseService';

export class SurveyService extends BaseService {
  getSurveyList(mobileNumber: string) {
    return this.apiService.get('GetSurveyDetails?mobileno=' + mobileNumber);
  }
}
