import {Linking, PermissionsAndroid, Platform} from 'react-native';
import {ColorTheme} from '../theme/Colors';

import I18n from 'i18n-js';

export function GetStatusColor(status: string) {
  const normalized = (status || '').toUpperCase().replace(/-/g, '_');
  switch (normalized) {
    case 'INITIATED':
    case 'REGISTERED':
      return ColorTheme.YELLOW;
    case 'ALLOCATED':
    case 'ACCEPTED':
      return ColorTheme.BLUE;
    case 'IN_PROGRESS':
      return ColorTheme.ORANGE;
    case 'REJECTED':
    case 'ESCALATED':
    case 'REOPENED':
      return ColorTheme.RED;
    case 'RESOLVED':
    case 'VERIFIED':
    case 'CLOSED':
      return ColorTheme.GREEN;
    default:
      return ColorTheme.GRAY_DARK;
  }
}

export async function requestLocationPermission(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    return true;
  }
  try {
    const alreadyGranted = await PermissionsAndroid.check(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    );
    if (alreadyGranted) {
      return true;
    }
    const result = await PermissionsAndroid.requestMultiple([
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
    ]);
    return (
      result[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] ===
        PermissionsAndroid.RESULTS.GRANTED ||
      result[PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION] ===
        PermissionsAndroid.RESULTS.GRANTED
    );
  } catch {
    return false;
  }
}

export function getCurrentPositionWithFallback(): Promise<{
  latitude: number;
  longitude: number;
}> {
  const Geolocation = require('@react-native-community/geolocation').default;
  return new Promise((resolve, reject) => {
    Geolocation.getCurrentPosition(
      pos => {
        resolve({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        // Fallback to network/Wi-Fi/cell fused location when indoor GPS times out
        Geolocation.getCurrentPosition(
          pos => {
            resolve({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
          },
          err => reject(err),
          {enableHighAccuracy: false, timeout: 15000, maximumAge: 60000},
        );
      },
      {enableHighAccuracy: true, timeout: 8000, maximumAge: 15000},
    );
  });
}

export function isInsideMescomArea(lat: number, lng: number): boolean {
  return lat >= 12.2 && lat <= 14.85 && lng >= 74.25 && lng <= 76.7;
}

export function calculateDistanceMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

export function formatAgeMinutes(minutes?: number): string {
  if (minutes === undefined || minutes === null || isNaN(minutes)) {
    return '-';
  }
  const m = Math.max(0, Math.floor(minutes));
  const days = Math.floor(m / 1440);
  const hours = Math.floor((m % 1440) / 60);
  const mins = m % 60;
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${mins}m`;
  }
  return `${mins}m`;
}

export function buildGoogleMapsRouteUrl(
  latitude: number | string,
  longitude: number | string,
  platform: string = Platform.OS,
): {primary: string; fallback: string} {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const fallback = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}&travelmode=driving`;
  const primary =
    platform === 'ios'
      ? `comgooglemaps://?daddr=${lat},${lng}&directionsmode=driving`
      : `google.navigation:q=${lat},${lng}`;
  return {primary, fallback};
}

export async function openGoogleMapsRoute(
  latitude: number | string,
  longitude: number | string,
): Promise<boolean> {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!isFinite(lat) || !isFinite(lng) || (lat === 0 && lng === 0)) {
    return false;
  }
  const {primary, fallback} = buildGoogleMapsRouteUrl(lat, lng);
  try {
    const supported = await Linking.canOpenURL(primary);
    await Linking.openURL(supported ? primary : fallback);
    return true;
  } catch {
    try {
      await Linking.openURL(fallback);
      return true;
    } catch {
      return false;
    }
  }
}

export function GetDateDisplayValue(date: Date) {
  return `${date.getDate()}-${date.getMonth() + 1}-${date.getFullYear()}`;
}

export function GetTimeDisplayValue(date: Date) {
  const hours = date.getHours();
  const minutes = date.getMinutes();
  return `${hours > 12 ? hours - 12 : hours}:${minutes} ${
    hours >= 12 ? 'pm' : 'am'
  }`;
}

export function ObjectArraySort(property: string, order: 'asc' | 'desc') {
  var sort_order = 1;
  if (order === 'desc') {
    sort_order = -1;
  }
  return function (a: any, b: any) {
    // a should come before b in the sorted order
    if (a[property] < b[property]) {
      return -1 * sort_order;
      // a should come after b in the sorted order
    } else if (a[property] > b[property]) {
      return 1 * sort_order;
      // a and b are the same
    } else {
      return 0 * sort_order;
    }
  };
}

export function GetLabelAndValueByHierarchy(item: any) {
  const key = 'entity_name';

  switch (item.officetype) {
    //Zone
    case 1:
      return {
        label: 'Name',
        key,
      };
    //Circle
    case 2:
      return {
        label: 'Name',
        key,
      };
    //Division
    case 3:
      return {
        label: 'Name',
        key,
      };
    //Subdivision
    case 4:
      return {
        label: 'Name',
        key,
      };
    //Section
    case 5:
      return {
        label: 'Name',
        key,
      };
    //MeterReader
    case 6:
      return {
        label: 'MR Code',
        key: 'MeterReaderCode',
      };
    default:
      return {
        label: 'Name',
        key: 'entityid',
      };
  }
}
