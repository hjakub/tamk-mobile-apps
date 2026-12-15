export interface CurrencyOption {
  code: string;
  name: string;
  countryCode: string;
  popular?: boolean;
}

const TWEMOJI_BASE = 'https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/72x72';

const FLAG_HEX: Record<string, string> = {
  AUD: '1f1e6-1f1fa',
  BRL: '1f1e7-1f1f7',
  CAD: '1f1e8-1f1e6',
  CHF: '1f1e8-1f1ed',
  CNY: '1f1e8-1f1f3',
  CZK: '1f1e8-1f1ff',
  DKK: '1f1e9-1f1f0',
  EUR: '1f1ea-1f1fa',
  GBP: '1f1ec-1f1e7',
  HKD: '1f1ed-1f1f0',
  HUF: '1f1ed-1f1fa',
  IDR: '1f1ee-1f1e9',
  ILS: '1f1ee-1f1f1',
  INR: '1f1ee-1f1f3',
  ISK: '1f1ee-1f1f8',
  JPY: '1f1ef-1f1f5',
  KRW: '1f1f0-1f1f7',
  MXN: '1f1f2-1f1fd',
  MYR: '1f1f2-1f1fe',
  NOK: '1f1f3-1f1f4',
  NZD: '1f1f3-1f1ff',
  PHP: '1f1f5-1f1ed',
  PLN: '1f1f5-1f1f1',
  RON: '1f1f7-1f1f4',
  SEK: '1f1f8-1f1ea',
  SGD: '1f1f8-1f1ec',
  THB: '1f1f9-1f1ed',
  TRY: '1f1f9-1f1f7',
  USD: '1f1fa-1f1f8',
  ZAR: '1f1ff-1f1e6',
};

export function getCurrencyFlagUri(code: string): string {
  const hex = FLAG_HEX[code] ?? '1f310';
  return `${TWEMOJI_BASE}/${hex}.png`;
}

export const POPULAR_CODES = [
  'USD',
  'EUR',
  'JPY',
  'GBP',
  'CNY',
  'AUD',
  'CAD',
  'CHF',
] as const;

export const CURRENCIES: CurrencyOption[] = [
  { code: 'AUD', name: 'Australian Dollar', countryCode: 'AU', popular: true },
  { code: 'BRL', name: 'Brazilian Real', countryCode: 'BR' },
  { code: 'CAD', name: 'Canadian Dollar', countryCode: 'CA', popular: true },
  { code: 'CHF', name: 'Swiss Franc', countryCode: 'CH', popular: true },
  { code: 'CNY', name: 'Chinese Renminbi Yuan', countryCode: 'CN', popular: true },
  { code: 'CZK', name: 'Czech Koruna', countryCode: 'CZ' },
  { code: 'DKK', name: 'Danish Krone', countryCode: 'DK' },
  { code: 'EUR', name: 'Euro', countryCode: 'EU', popular: true },
  { code: 'GBP', name: 'British Pound', countryCode: 'GB', popular: true },
  { code: 'HKD', name: 'Hong Kong Dollar', countryCode: 'HK' },
  { code: 'HUF', name: 'Hungarian Forint', countryCode: 'HU' },
  { code: 'IDR', name: 'Indonesian Rupiah', countryCode: 'ID' },
  { code: 'ILS', name: 'Israeli New Sheqel', countryCode: 'IL' },
  { code: 'INR', name: 'Indian Rupee', countryCode: 'IN' },
  { code: 'ISK', name: 'Icelandic Króna', countryCode: 'IS' },
  { code: 'JPY', name: 'Japanese Yen', countryCode: 'JP', popular: true },
  { code: 'KRW', name: 'South Korean Won', countryCode: 'KR' },
  { code: 'MXN', name: 'Mexican Peso', countryCode: 'MX' },
  { code: 'MYR', name: 'Malaysian Ringgit', countryCode: 'MY' },
  { code: 'NOK', name: 'Norwegian Krone', countryCode: 'NO' },
  { code: 'NZD', name: 'New Zealand Dollar', countryCode: 'NZ' },
  { code: 'PHP', name: 'Philippine Peso', countryCode: 'PH' },
  { code: 'PLN', name: 'Polish Złoty', countryCode: 'PL' },
  { code: 'RON', name: 'Romanian Leu', countryCode: 'RO' },
  { code: 'SEK', name: 'Swedish Krona', countryCode: 'SE' },
  { code: 'SGD', name: 'Singapore Dollar', countryCode: 'SG' },
  { code: 'THB', name: 'Thai Baht', countryCode: 'TH' },
  { code: 'TRY', name: 'Turkish Lira', countryCode: 'TR' },
  { code: 'USD', name: 'United States Dollar', countryCode: 'US', popular: true },
  { code: 'ZAR', name: 'South African Rand', countryCode: 'ZA' },
];