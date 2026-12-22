import {BaseService} from '../../core/api/BaseService';

export class ServiceRequestService extends BaseService {
  getServiceCategories() {
    return this.apiService.get('ServiceData');
  }
  getServices(id: string) {
    return this.apiService.get('ServiceData?id=' + id);
  }
}
