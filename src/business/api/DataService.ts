import {Alert} from 'react-native';
import {BaseService} from '../../core/api/BaseService';

export class DataService extends BaseService {
  getTariffPlans() {
    return this.apiService.get('GetTariffPlanDetails');
  }

  getTariffPlanDetails(tariffPLanId: number) {
    return this.apiService.post('GetTariffPlanDetails', {
      tariff_cat_id: tariffPLanId,
    });
  }

  getEnergyChargesForTariff(tariffcatid: number, units: number) {
    return this.apiService.get(
      `GetEnergyChargesForTariff?tariffcatid=${tariffcatid}&units=${units}`,
    );
  }

  getEntities() {
    return this.apiService.get('EntityInfo');
  }

  getEntityList(entityTypeId: string) {
    return this.apiService.get('EntityInfo?entitytypeid=' + entityTypeId);
  }

  getFAQuestionCategories() {
    return this.apiService.get('MescomFAQ');
  }

  getFAQuestions(categoryId: string) {
    return this.apiService.get('MescomFAQ/' + categoryId);
  }

  getWebURL(urlType: string) {
    return this.apiService.get(urlType);
  }

  getContactList() {
    return this.apiService.get('GetContactUsDetails');
  }

  getEmployeeData(phoneNumber: string, googlepushtokenno?: string) {
    return this.apiService.get(
      `GetDataOnloadEmployee?staff_mobileno=${phoneNumber}${
        googlepushtokenno ? '&googlepushtokenno=' + googlepushtokenno : ''
      }`,
    );
  }

  getSupportEmail() {
    return this.apiService.get('GetSupportEmail');
  }
}
