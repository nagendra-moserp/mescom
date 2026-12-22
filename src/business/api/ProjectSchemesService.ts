import {BaseService} from '../../core/api/BaseService';

export class ProjectSchemesService extends BaseService {
  getProjectSchemesInfo(type: string) {
    return this.apiService.get(type);
  }
}
