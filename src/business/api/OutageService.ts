import {BaseService} from '../../core/api/BaseService';

export class OutageService extends BaseService {
  getPowerOutages(accountid: string) {
    return this.apiService.get('GetPowerOutage?accountid=' + accountid);
  }

  getOutagesSubmittedByEmployee(mobileNumber: string) {
    return this.apiService.get(
      'GetOutagesSubmittedByEmployee?mobileno=' + mobileNumber,
    );
  }
  getOutagesByOffice(data: {
    staff_mobileno: string;
    Entityid: number;
    officetype: number;
  }) {
    return this.apiService.post('GetOutagesByOffice', data);
  }

  getOutageDataForEmployee(data: {
    staff_mobileno: string;
    Entityid: number;
    officetype: number;
  }) {
    return this.apiService.post('GetOutageDataForEmployee', data);
  }

  deactivateOutage(outageid: string) {
    return this.apiService.post('DeactivateOutage', {outageid});
  }

  getOutageTypes() {
    return this.apiService.get('GetOutageTypes');
  }

  getOutageReasons() {
    return this.apiService.get('GetOutageReasons');
  }

  getOutageEquipmentTypes() {
    return this.apiService.get('GetOutageEquipmentTypes');
  }

  getSubstationsBySubdivision(sdoCode: string) {
    return this.apiService.get(
      'GetSubstationsBySubdivision?sdo_code=' + sdoCode,
    );
  }

  getSectionsByEntityId(entityId: string) {
    return this.apiService.get('GetDownStreamOffices?entity_id=' + entityId);
  }

  getFeederDetailsBySubdivisionAndSubstation(
    sdoCode: string,
    substation: string,
  ) {
    return this.apiService.get(
      `GetFeederDetailsBySubdivisionAndSubstation?sdo_code=${sdoCode}&substation=` +
        substation,
    );
  }

  setPowerOutage(data: {
    sdo_code: string;
    section_code: string;
    outage_type: string;
    outage_from: any;
    outage_to: any;
    equipment_type: string;
    feeder_id: string;
    dtc_name: string;
    main_area: string;
    area_affected: string;
    outage_reason: string;
    informed_by: string;
    createdby: string;
  }) {
    return this.apiService.post('SetPowerOutage', data);
  }

  //     sdo_code: <auto-calculated>
  // Section_code: <auto-calculated>
  // outage_type: <combo-selection>. values: Scheduled(1), Unscheduled (2), Main Supply Failure (3)
  // outage_from: <timestamp>
  // outage_to: <timestamp>
  // equipment_type: <combo-selection>. values: Feeder (F), Transformer (TC), Section Area (S)
  // feeder_id: if equipment type is F, <combo - selection>. values from API (disable for other cases)
  // dtc_name: If equipment_type is TC, Text input (disable for other cases)
  // main_area: If equipment_type is S, Text input (disable for other cases)
  // area_affected: if equipment type is F, <combo - selection>. values from API (else text input)
  // outage_reason: <combo-selection>: values from API
  // Informed_by: Mobile number auto-calculate
}
