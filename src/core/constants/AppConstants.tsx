export const USE_LOCAL_SERVER = true; // true = local test server, false = production server (set to false for release builds)

// Set to true to unhide the newly added Part B Employee Dashboard tiles
export const SHOW_PART_B_DASHBOARD_TILES = true;

let apiEndpoint = '';
let termsAndConditionsUrl = '';
let privacyPolicyUrl = '';

if (USE_LOCAL_SERVER) {
  apiEndpoint = 'http://122.166.252.87:46918/CE/';
  termsAndConditionsUrl =
    'http://122.166.252.87:46918/CE/static/terms_condition.html';
  privacyPolicyUrl =
    'http://122.166.252.87:46918/CE/static/privacy_policy.html';
} else {
  apiEndpoint = 'https://nannamescom.mesco.in/CE_M/';
  termsAndConditionsUrl =
    'https://nannamescom.mesco.in/CE_M/static/terms_condition.html';
  privacyPolicyUrl =
    'https://nannamescom.mesco.in/CE_M/static/privacy_policy.html';
}

export const AppConstant = {
  apiEndpoint,
  termsAndConditionsUrl,
  privacyPolicyUrl,
};

export const Environment = [
  {label: 'Test', key: 'T'},
  {label: 'Production', key: 'P'},
];

export const RelationshipList = [
  {label: 'Owner', key: 'Owner'},
  {label: 'Tenant/Lease Holder', key: 'Tenant/Lease Holder'},
  {label: 'Builder', key: 'Builder'},
  {label: 'Land Owner', key: 'Land Owner'},
  {label: 'Society/Association', key: 'Society/Association'},
];

export const AccountTypeList = [
  {label: 'RAPDRP (Urban)', key: 'RAPDRP'},
  {label: 'Non RAPDRP (Rural)', key: 'NON-RAPDRP'},
];

export const Contact = {
  Dial1912: `tel:${1912}`,
  twitter: 'https://twitter.com/mescom_official',
  facebook: 'https://www.facebook.com/mescomkarnataka',
  youtube: 'https://www.youtube.com/c/mangaloreescom',
  mescom: 'https://mescom.karnataka.gov.in',
  governmentApps: 'https://apps.karnataka.gov.in',
  governmentSites: 'http://www.kar.nic.in/Sites.htm',
  androidAppLink:
    'https://play.google.com/store/apps/details?id=com.mescom.mobileapp.android',
  iosAppLink: 'https://apps.apple.com/in/app/nanna-mescom/id1608686007',
};

export const LanguageList = [
  {label: 'Engilsh', key: 'en'},
  {label: 'ಕನ್ನಡ', key: 'kan'},
];
