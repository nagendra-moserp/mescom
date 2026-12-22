import {BaseService} from '../../core/api/BaseService';

export class TheftReportService extends BaseService {
  createTheftReport(request: {
    description: string;
    latitude: string;
    longitude: string;
    reportedby: string;
    photo: string;
  }) {
    return this.apiService.post('ReportTheft', request);
  }
}
