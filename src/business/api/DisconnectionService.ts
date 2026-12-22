import {BaseService} from '../../core/api/BaseService';

export class DisconnectionService extends BaseService {
  getPendingDisconnectionListByEmployee(data: {
    staff_mobileno: string;
    officetype: string;
    Entityid: string;
    pageNo?: number;
    tariff?: string;
  }) {
    return this.apiService.post('DisconnectionListEmployee', data);
  }

  getPendingDisconnectionListByMRCode(data: {
    staff_mobileno: string;
    officetype: string;
    entity_id: string;
    pageNo: number;
    mrcode: string;
    tariff?: string;
  }) {
    return this.apiService.post('GetDisconnectionListAccountWise', data);
  }

  getTariffValuesForDisconnection() {
    return this.apiService.get('GetTariffValuesForDisconnection');
  }
}
