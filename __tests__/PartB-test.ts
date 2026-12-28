import {
  hasActivityPermission,
  isStaffOrFieldUser,
  resolveRoleCode,
} from '../src/context/UserContext';
import {
  buildGoogleMapsRouteUrl,
  calculateDistanceMeters,
  formatAgeMinutes,
  GetStatusColor,
  isInsideMescomArea,
} from '../src/core/utility/Utilities';
import {ColorTheme} from '../src/core/theme/Colors';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(null)),
  setItem: jest.fn(() => Promise.resolve()),
}));

jest.mock('@react-native-community/netinfo', () => ({
  fetch: jest.fn(() => Promise.resolve({isConnected: true})),
}));

describe('Nanna MESCOM Part B - Role & Activity Permissions', () => {
  test('resolves Powerman role and enforces view-only permissions', () => {
    const powerman = {roleid: 2, roleCode: 'POWERMAN'};
    expect(resolveRoleCode(powerman)).toBe('POWERMAN');
    expect(isStaffOrFieldUser(powerman)).toBe(true);
    expect(hasActivityPermission(powerman, 'VIEW_COMPLAINTS')).toBe(true);
    expect(hasActivityPermission(powerman, 'GPS_CHECKIN')).toBe(true);
    expect(hasActivityPermission(powerman, 'ALLOCATE_COMPLAINT')).toBe(false);
    expect(hasActivityPermission(powerman, 'BULK_UPDATE')).toBe(false);
    expect(hasActivityPermission(powerman, 'MANAGE_ROLES')).toBe(false);
  });

  test('respects dynamic Admin-assigned activity list in real time', () => {
    const customOfficer = {
      roleid: 2,
      roleCode: 'CUSTOM_INSPECTOR',
      activities: ['VIEW_COMPLAINTS', 'SEARCH_COMPLAINT'],
    };
    expect(hasActivityPermission(customOfficer, 'SEARCH_COMPLAINT')).toBe(true);
    expect(hasActivityPermission(customOfficer, 'ALLOCATE_COMPLAINT')).toBe(false);

    const emptyCustomRole = {
      roleid: 13,
      roleCode: 'TEST_CODE',
      activities: [],
    };
    expect(hasActivityPermission(emptyCustomRole, 'VIEW_COMPLAINTS')).toBe(false);
    expect(hasActivityPermission(emptyCustomRole, 'ALLOCATE_COMPLAINT')).toBe(false);
  });
});

describe('Nanna MESCOM Part B - GPS & Google Maps Helpers', () => {
  test('builds Google Maps route URLs for Android and iOS', () => {
    const androidUrl = buildGoogleMapsRouteUrl(12.9141, 74.856, 'android');
    expect(androidUrl.primary).toBe('google.navigation:q=12.9141,74.856');
    expect(androidUrl.fallback).toContain('destination=12.9141,74.856');

    const iosUrl = buildGoogleMapsRouteUrl(12.9141, 74.856, 'ios');
    expect(iosUrl.primary).toBe(
      'comgooglemaps://?daddr=12.9141,74.856&directionsmode=driving',
    );
    expect(iosUrl.fallback).toContain('destination=12.9141,74.856');
  });

  test('validates MESCOM jurisdiction bounds and 100m check-in radius', () => {
    expect(isInsideMescomArea(12.9141, 74.856)).toBe(true); // Mangalore
    expect(isInsideMescomArea(28.6139, 77.209)).toBe(false); // Delhi
    const dist = calculateDistanceMeters(12.9141, 74.856, 12.9142, 74.8561);
    expect(dist).toBeLessThan(30);
  });

  test('maps Part B lifecycle status colors and ageing format', () => {
    expect(GetStatusColor('REGISTERED')).toBe(ColorTheme.YELLOW);
    expect(GetStatusColor('ALLOCATED')).toBe(ColorTheme.BLUE);
    expect(GetStatusColor('IN_PROGRESS')).toBe(ColorTheme.ORANGE);
    expect(GetStatusColor('ESCALATED')).toBe(ColorTheme.RED);
    expect(GetStatusColor('CLOSED')).toBe(ColorTheme.GREEN);
    expect(formatAgeMinutes(224)).toBe('3h 44m');
  });
});
