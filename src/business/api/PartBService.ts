import AsyncStorage from '@react-native-async-storage/async-storage';
import {BaseService} from '../../core/api/BaseService';

export class PartBService extends BaseService {
  getConsumerGPS(accountId: string) {
    return this.apiService.get('PartB/ConsumerGPS', {accountid: accountId});
  }

  getUserPermissions(mobileno: string) {
    return this.apiService.get('PartB/UserPermissions', {mobileno});
  }

  getPowermanTasks(staff_mobileno: string) {
    return this.apiService.get('PartB/PowermanTasks', {staff_mobileno});
  }

  executePowermanAction(request: {
    staff_mobileno: string;
    ccccomplaintid: string;
    action: 'ACCEPT' | 'START' | 'CHECKIN';
    latitude?: number;
    longitude?: number;
    client_timestamp?: string;
    client_action_id?: string;
    remarks?: string;
    photo_base64?: string;
  }) {
    return this.apiService.post('PartB/PowermanActivityAction', request);
  }

  registerByServiceStation(request: {
    staff_mobileno: string;
    channel: string;
    accountid: string;
    mobilenumber: string;
    consumername?: string;
    rrnumber?: string;
    category: string;
    subcategory: string;
    remarks: string;
    priority_level?: string;
    latitude?: string;
    longitude?: string;
    location_source?: string;
    accuracy_meters?: number;
    manual_address?: string;
    subdivision_code?: string;
    section_code?: string;
  }) {
    return this.apiService.post('PartB/ServiceStationRegister', request);
  }

  getOfficerComplaints(request: {
    staff_mobileno: string;
    entity_id?: number;
    office_type?: number;
    category_id?: string;
    subcategory_id?: string;
    status?: string;
    sort_order?: 'ASC' | 'DESC';
  }) {
    return this.apiService.post('PartB/OfficerComplaints', request);
  }

  getPowermanWorkload(entityId: number, staff_mobileno: string) {
    return this.apiService.get('PartB/PowermanWorkload', {
      entityId,
      staff_mobileno,
    });
  }

  allocateComplaint(request: {
    ccccomplaintid: string;
    powerman_staff_id: number;
    allocated_by_mobileno: string;
    allocated_by_staff_id?: number;
    allocated_by_name?: string;
    is_reallocate?: boolean;
    remarks?: string;
  }) {
    return this.apiService.post('PartB/AllocateComplaint', request);
  }

  bulkUpdateComplaints(request: {
    staff_mobileno: string;
    target_status: string;
    remarks: string;
    complaint_ids: string[];
  }) {
    return this.apiService.post('PartB/BulkUpdateComplaints', request);
  }

  searchComplaints(staff_mobileno: string, query: string) {
    return this.apiService.post('PartB/SearchComplaints', {
      staff_mobileno,
      query,
    });
  }

  getComplaintDetail(ccccomplaintid: string, staff_mobileno?: string) {
    return this.apiService.get('PartB/ComplaintDetail', {
      ccccomplaintid,
      staff_mobileno: staff_mobileno || '',
    });
  }

  /** Refresh role & activity permissions from server so Admin Web Matrix updates apply without re-login. */
  syncLivePermissions(
    user: any,
    setUser?: (updated: any) => void,
  ): Promise<void> {
    const mobile = (
      user?.CustomerData?.phoneno ||
      user?.phoneNumber ||
      user?.staff_mobileno ||
      ''
    ).toString();
    if (!mobile || typeof setUser !== 'function') {
      return Promise.resolve();
    }
    return this.getUserPermissions(mobile)
      .then((res: any) => {
        const p = res?.permissions;
        if (!res || res.error || !p || !Array.isArray(p.activities)) {
          return;
        }
        const nextRole = p.rolecode || user.roleCode;
        const prevKey = JSON.stringify({
          r: user.roleCode || '',
          a: Array.isArray(user.activities) ? user.activities : null,
        });
        const nextKey = JSON.stringify({
          r: nextRole || '',
          a: p.activities,
        });
        if (prevKey !== nextKey) {
          const updatedUser = {
            ...user,
            roleCode: nextRole,
            roleName: p.rolename || user.roleName,
            activities: p.activities,
          };
          setUser(updatedUser);
          AsyncStorage.setItem('user', JSON.stringify(updatedUser)).catch(
            () => {},
          );
        }
      })
      .catch(() => {});
  }
}
