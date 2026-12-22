export type PartBRoleCode =
  | 'CONSUMER'
  | 'POWERMAN'
  | 'SERVICE_STATION'
  | 'SECTION_OFFICER'
  | 'MESCOM_OFFICER'
  | 'ADMIN'
  | string;

export type PartBActivityCode =
  | 'REGISTER_COMPLAINT'
  | 'VIEW_COMPLAINTS'
  | 'ALLOCATE_COMPLAINT'
  | 'UPDATE_STATUS'
  | 'BULK_UPDATE'
  | 'GPS_CHECKIN'
  | 'VIEW_MAP'
  | 'SEARCH_COMPLAINT'
  | 'FETCH_REPORTS'
  | 'MANAGE_USERS'
  | 'MANAGE_ROLES'
  | 'MANAGE_CATEGORIES'
  | 'CONFIGURE_SLA'
  | 'VIEW_AUDIT_LOG';

export type LocationSourceType =
  | 'CONSUMER_MAP_PIN'
  | 'BULK_MASTER_DATA'
  | 'DEVICE_GPS'
  | 'ADDRESS_ONLY';

export type ComplaintLifecycleState =
  | 'REGISTERED'
  | 'ALLOCATED'
  | 'ACCEPTED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'VERIFIED'
  | 'CLOSED'
  | 'ESCALATED'
  | 'REOPENED';

export interface ConsumerGpsInfo {
  accountid: string;
  rrnumber?: string;
  account_type?: string;
  latitude?: number | null;
  longitude?: number | null;
  source: LocationSourceType | string;
  section_code?: string;
  load_date?: string;
  in_mescom_area?: boolean;
}

export interface PartBComplaintItem {
  usercomplaintid?: number;
  ccccomplaintid: string;
  sampark_ref?: string;
  cccdocketno?: string;
  sakala_gsc_no?: string;
  accountid?: string;
  rrno?: string;
  user_name?: string;
  mobile_no?: string | number;
  user_address?: string;
  category?: string;
  sub_category?: string;
  current_state: string;
  priority_level?: string;
  channel?: string;
  assigned_powerman_id?: number;
  assigned_powerman_name?: string;
  section_code?: string;
  createdate?: string;
  updated_time?: string;
  sla_due_time?: string;
  age_minutes?: number;
  latitude?: number | string | null;
  longitude?: number | string | null;
  location_source?: string;
  CheckInTimestamp?: string;
  CheckInDistanceMeters?: number;
}

export interface PowermanWorkloadItem {
  staff_id: number;
  staff_name: string;
  staff_mobileno: string;
  ref_entity_id: number;
  open_tasks: number;
}

export interface BulkUpdateSummary {
  updated: number;
  skipped: number;
  failed: number;
  results: Array<{
    ccccomplaintid: string;
    outcome: 'UPDATED' | 'SKIPPED' | 'FAILED';
    reason: string;
  }>;
}
