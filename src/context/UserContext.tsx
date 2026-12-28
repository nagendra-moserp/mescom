import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Alert, AppState, View} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {PartBActivityCode, PartBRoleCode} from '../core/models/PartBModels';

export const SESSION_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes (all roles)
const LAST_ACTIVITY_KEY = 'session_last_activity_at';

export type User = {
  auth_token: string;
  email: string;
  phoneNumber: string;
  defaultAccountNumber: string;
  name: string;
  CustomerData: any;
  roleid?: number;
  roleCode?: PartBRoleCode;
  roleName?: string;
  activities?: PartBActivityCode[];
};

const DEFAULT_ROLE_ACTIVITIES: Record<string, PartBActivityCode[]> = {
  CONSUMER: ['REGISTER_COMPLAINT', 'VIEW_COMPLAINTS', 'VIEW_MAP'],
  POWERMAN: ['VIEW_COMPLAINTS', 'GPS_CHECKIN', 'VIEW_MAP', 'SEARCH_COMPLAINT'],
  SERVICE_STATION: [
    'REGISTER_COMPLAINT',
    'VIEW_COMPLAINTS',
    'ALLOCATE_COMPLAINT',
    'UPDATE_STATUS',
    'BULK_UPDATE',
    'GPS_CHECKIN',
    'VIEW_MAP',
    'SEARCH_COMPLAINT',
    'FETCH_REPORTS',
  ],
  SECTION_OFFICER: [
    'REGISTER_COMPLAINT',
    'VIEW_COMPLAINTS',
    'ALLOCATE_COMPLAINT',
    'UPDATE_STATUS',
    'BULK_UPDATE',
    'VIEW_MAP',
    'SEARCH_COMPLAINT',
    'FETCH_REPORTS',
  ],
  MESCOM_OFFICER: [
    'VIEW_COMPLAINTS',
    'ALLOCATE_COMPLAINT',
    'UPDATE_STATUS',
    'BULK_UPDATE',
    'VIEW_MAP',
    'SEARCH_COMPLAINT',
    'FETCH_REPORTS',
  ],
  ADMIN: [
    'REGISTER_COMPLAINT',
    'VIEW_COMPLAINTS',
    'ALLOCATE_COMPLAINT',
    'UPDATE_STATUS',
    'BULK_UPDATE',
    'GPS_CHECKIN',
    'VIEW_MAP',
    'SEARCH_COMPLAINT',
    'FETCH_REPORTS',
    'MANAGE_USERS',
    'MANAGE_ROLES',
    'MANAGE_CATEGORIES',
    'CONFIGURE_SLA',
    'VIEW_AUDIT_LOG',
  ],
};

export function resolveRoleCode(user: any): PartBRoleCode {
  if (!user) {
    return 'CONSUMER';
  }
  if (user.roleCode) {
    return String(user.roleCode).toUpperCase();
  }
  if (user.employeeData?.roleCode) {
    return String(user.employeeData.roleCode).toUpperCase();
  }
  const desg = String(
    user.desgname || user.employeeData?.desgname || '',
  ).toUpperCase();
  if (desg.includes('POWERMAN') || desg.includes('LINEMAN')) {
    return 'POWERMAN';
  }
  if (
    desg.includes('SERVICE STATION') ||
    desg.includes('SERVICE_STATION') ||
    /\bSS\b/.test(desg)
  ) {
    return 'SERVICE_STATION';
  }
  if (user.roleid == 2 || user.roleid == 5 || user.employeeData) {
    return 'SECTION_OFFICER';
  }
  return 'CONSUMER';
}

export function isStaffOrFieldUser(user: any): boolean {
  const roleCode = resolveRoleCode(user);
  return roleCode !== 'CONSUMER' || user?.roleid == 2 || user?.roleid == 5;
}

export function hasActivityPermission(
  user: any,
  activityCode: PartBActivityCode,
): boolean {
  const roleCode = resolveRoleCode(user);
  if (roleCode === 'ADMIN') {
    return true;
  }
  const dynamicList: string[] | undefined =
    user?.activities || user?.employeeData?.activities;
  if (Array.isArray(dynamicList)) {
    return dynamicList.includes(activityCode);
  }
  const defaults = DEFAULT_ROLE_ACTIVITIES[roleCode] || [];
  return defaults.includes(activityCode);
}

const UserContext = React.createContext<{
  user: any;
  setUser: (user: User) => void;
}>({
  user: null as any,
  setUser: (_user: any) => {},
});
export default UserContext;

export const UserContextProvider = (props: any) => {
  const [state, setState] = useState({
    user: props.value,
    setUser: (_user: any) => {},
  });
  const lastActivityRef = useRef<number>(0);
  const lastPersistedRef = useRef<number>(0);
  const timeoutHandledRef = useRef<boolean>(false);

  const isLoggedIn = Boolean(state.user);

  const persistActivity = useCallback((now: number, force = false) => {
    lastActivityRef.current = now;
    if (force || now - lastPersistedRef.current >= 15000) {
      lastPersistedRef.current = now;
      AsyncStorage.setItem(LAST_ACTIVITY_KEY, String(now)).catch(() => {});
    }
  }, []);

  const setUser = useCallback(
    (user: any) => {
      timeoutHandledRef.current = false;
      if (user) {
        persistActivity(Date.now(), true);
      } else {
        AsyncStorage.removeItem(LAST_ACTIVITY_KEY).catch(() => {});
      }
      setState(prev => ({...prev, user}));
    },
    [persistActivity],
  );

  const expireCustomerSession = useCallback(async () => {
    if (timeoutHandledRef.current) {
      return;
    }
    timeoutHandledRef.current = true;
    await AsyncStorage.multiRemove(['user', LAST_ACTIVITY_KEY]).catch(() => {});
    setState(prev => ({...prev, user: null}));
    if (typeof props.onSessionTimeout === 'function') {
      props.onSessionTimeout();
    }
    Alert.alert(
      'Session Expired',
      'Your session has timed out due to inactivity. Please log in again.',
    );
  }, [props]);

  const checkSessionTimeout = useCallback(async () => {
    if (!isLoggedIn || timeoutHandledRef.current) {
      return;
    }
    let lastActive = lastActivityRef.current;
    try {
      const stored = await AsyncStorage.getItem(LAST_ACTIVITY_KEY);
      if (stored) {
        const parsed = Number(stored);
        if (!Number.isNaN(parsed) && parsed > 0) {
          lastActive =
            lastActive === 0 ? parsed : Math.max(lastActive, parsed);
          lastActivityRef.current = lastActive;
        }
      } else if (lastActive === 0) {
        persistActivity(Date.now(), true);
        return;
      }
    } catch {}

    if (Date.now() - lastActive >= SESSION_TIMEOUT_MS) {
      expireCustomerSession();
    }
  }, [expireCustomerSession, isLoggedIn, persistActivity]);

  useEffect(() => {
    if (!isLoggedIn) {
      return;
    }
    checkSessionTimeout();
    const interval = setInterval(() => {
      checkSessionTimeout();
    }, 30000);
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        checkSessionTimeout();
      } else if (nextState === 'background' || nextState === 'inactive') {
        if (lastActivityRef.current > 0) {
          persistActivity(lastActivityRef.current, true);
        }
      }
    });
    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [checkSessionTimeout, isLoggedIn, persistActivity]);

  const onTouchActivity = useCallback(() => {
    if (isLoggedIn && !timeoutHandledRef.current) {
      persistActivity(Date.now(), false);
    }
  }, [isLoggedIn, persistActivity]);

  const contextValue = {
    user: state.user,
    setUser,
  };

  return (
    <UserContext.Provider value={contextValue}>
      <View style={{flex: 1}} onTouchStart={onTouchActivity}>
        {props.children}
      </View>
    </UserContext.Provider>
  );
};
