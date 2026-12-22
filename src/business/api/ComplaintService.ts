import {BaseService} from '../../core/api/BaseService';

export class ComplaintService extends BaseService {
  getComplaintCategories() {
    return this.apiService.get('MasterComplaintApi');
  }

  getComplaintSubCategories(categoryId: number) {
    // return this.apiService.get("MasterComplaintApi/" + categoryId);
    return this.apiService.get('MasterComplaintApi/' + categoryId);
  }

  getComplaintHistoryOnMob(accountId: string, mobileNumber: string) {
    return this.apiService.post('ComplaintHistoryOnMob', {
      accountid: accountId,
      mobile_no: mobileNumber,
    });
  }

  createComplain(request: {
    accountId: string;
    mobileNumber: string;
    categoryId: number;
    subCategoryId: number;
    description: string;
    latitude: string;
    longitude: string;
    RRNumber?: string;
    consumerName?: string;
    subdivisionCode?: string;
    sectionCode?: string;
    location_source?: string;
    accuracy_meters?: number;
    device_latitude?: number;
    device_longitude?: number;
    manual_address?: string;
    channel?: string;
    registered_by?: string;
    priority_level?: string;
    photo?: string;
  }) {
    return this.apiService.post('NewCCCComplaint', {
      accountid: request.accountId,
      rrnumber: request.RRNumber,
      mobilenumber: request.mobileNumber.toString(),
      consumername: request.consumerName,
      category: request.categoryId,
      subcategory: request.subCategoryId,
      remarks: request.description,
      latitude: request.latitude,
      longitude: request.longitude,
      subdivision_code: request.subdivisionCode,
      section_code: request.sectionCode,
      location_source: request.location_source,
      accuracy_meters: request.accuracy_meters,
      device_latitude: request.device_latitude,
      device_longitude: request.device_longitude,
      manual_address: request.manual_address,
      channel: request.channel,
      registered_by: request.registered_by,
      priority_level: request.priority_level,
      photo: request.photo,
    });
  }

  getComplaintsByEmployee(request: {
    staff_mobileno: string;
    officetype: string;
    Entityid: string;
    pageNumber?: string;
    flag?: string;
    status: string;
  }) {
    return this.apiService.post('ComplaintEmployeeWise', {
      staff_mobileno: request.staff_mobileno,
      officetype: request.officetype,
      Entityid: request.Entityid,
      status: request.status,
      PageNo: request.pageNumber,
      flag: request.flag || 1,
    });
  }

  getComplaintStatusByComplaintId(complaintId: string) {
    return this.apiService.get(
      'GetComplaintStatusByComplaintId?ccccomplaintid=' + complaintId,
    );
  }

  updateComplaintStatusByEmployee(request: {
    ccccomplaintid: string;
    docketstatus: string;
    status_description: string;
    updated_by: string;
  }) {
    return this.apiService.post('UpdateComplaintStatusByEmployee', request);
  }
}
