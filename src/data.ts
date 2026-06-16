/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Country, ShippingRate, CountryZone, ZoneRate } from './types';

const DEFAULT_COUNTRIES: Country[] = [
  { code: 'SA', nameAr: 'المملكة العربية السعودية', nameEn: 'Saudi Arabia', flag: '🇸🇦' },
  { code: 'AE', nameAr: 'الإمارات العربية المتحدة', nameEn: 'United Arab Emirates', flag: '🇦🇪' },
  { code: 'KW', nameAr: 'دولة الكويت', nameEn: 'Kuwait', flag: '🇰🇼' },
  { code: 'QA', nameAr: 'دولة قطر', nameEn: 'Qatar', flag: '🇶🇦' },
  { code: 'BH', nameAr: 'مملكة البحرين', nameEn: 'Bahrain', flag: '🇧🇭' },
  { code: 'OM', nameAr: 'سلطنة عمان', nameEn: 'Oman', flag: '🇴🇲' },
  { code: 'US', nameAr: 'الولايات المتحدة الأمريكية', nameEn: 'United States', flag: '🇺🇸' },
  { code: 'CA', nameAr: 'كندا', nameEn: 'Canada', flag: '🇨🇦' },
  { code: 'ES', nameAr: 'إسبانيا', nameEn: 'Spain', flag: '🇪🇸' },
  { code: 'IT', nameAr: 'إيطاليا', nameEn: 'Italy', flag: '🇮🇹' },
  { code: 'FR', nameAr: 'فرنسا', nameEn: 'France', flag: '🇫🇷' },
  { code: 'DE', nameAr: 'ألمانيا', nameEn: 'Germany', flag: '🇩🇪' },
  { code: 'BE', nameAr: 'بلجيكا', nameEn: 'Belgium', flag: '🇧🇪' },
  { code: 'EG', nameAr: 'جمهورية مصر العربية', nameEn: 'Egypt', flag: '🇪🇬' },
  { code: 'JO', nameAr: 'المملكة الأردنية الهاشمية', nameEn: 'Jordan', flag: '🇯🇴' },
];

const loadCountries = (): Country[] => {
  if (typeof window !== 'undefined') {
    const saved = localStorage.getItem('shipgate_countries_list');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return DEFAULT_COUNTRIES;
      }
    }
  }
  return DEFAULT_COUNTRIES;
};

export const COUNTRIES: Country[] = loadCountries();

export const DEFAULT_SHIPPING_RATES: ShippingRate[] = [
  // SA -> EG
  { id: '1', fromCountry: 'SA', toCountry: 'EG', carrier: 'aramex', basePrice: 160, pricePerKg: 40, estimatedDays: '5-7 أيام' },
  { id: '2', fromCountry: 'SA', toCountry: 'EG', carrier: 'fedex', basePrice: 220, pricePerKg: 50, estimatedDays: '3-4 أيام' },
  { id: '3', fromCountry: 'SA', toCountry: 'EG', carrier: 'dhl', basePrice: 300, pricePerKg: 70, estimatedDays: '2-3 أيام' },

  // AE -> SA
  { id: '4', fromCountry: 'AE', toCountry: 'SA', carrier: 'aramex', basePrice: 130, pricePerKg: 30, estimatedDays: '4-5 أيام' },
  { id: '5', fromCountry: 'AE', toCountry: 'SA', carrier: 'fedex', basePrice: 190, pricePerKg: 45, estimatedDays: '2-3 أيام' },
  { id: '6', fromCountry: 'AE', toCountry: 'SA', carrier: 'dhl', basePrice: 260, pricePerKg: 60, estimatedDays: '1-2 أيام' },

  // SA -> AE
  { id: '7', fromCountry: 'SA', toCountry: 'AE', carrier: 'aramex', basePrice: 150, pricePerKg: 35, estimatedDays: '4-5 أيام' },
  { id: '8', fromCountry: 'SA', toCountry: 'AE', carrier: 'fedex', basePrice: 210, pricePerKg: 48, estimatedDays: '2-3 أيام' },
  { id: '9', fromCountry: 'SA', toCountry: 'AE', carrier: 'dhl', basePrice: 280, pricePerKg: 65, estimatedDays: '1-2 أيام' },

  // US -> SA
  { id: '10', fromCountry: 'US', toCountry: 'SA', carrier: 'aramex', basePrice: 340, pricePerKg: 75, estimatedDays: '7-10 أيام' },
  { id: '11', fromCountry: 'US', toCountry: 'SA', carrier: 'fedex', basePrice: 450, pricePerKg: 95, estimatedDays: '4-5 أيام' },
  { id: '12', fromCountry: 'US', toCountry: 'SA', carrier: 'dhl', basePrice: 560, pricePerKg: 110, estimatedDays: '3-4 أيام' },

  // SA -> US
  { id: '13', fromCountry: 'SA', toCountry: 'US', carrier: 'aramex', basePrice: 360, pricePerKg: 80, estimatedDays: '7-10 أيام' },
  { id: '14', fromCountry: 'SA', toCountry: 'US', carrier: 'fedex', basePrice: 480, pricePerKg: 100, estimatedDays: '4-5 أيام' },
  { id: '15', fromCountry: 'SA', toCountry: 'US', carrier: 'dhl', basePrice: 600, pricePerKg: 120, estimatedDays: '3-4 أيام' },

  // EG -> SA
  { id: '16', fromCountry: 'EG', toCountry: 'SA', carrier: 'aramex', basePrice: 180, pricePerKg: 45, estimatedDays: '5-7 أيام' },
  { id: '17', fromCountry: 'EG', toCountry: 'SA', carrier: 'fedex', basePrice: 260, pricePerKg: 55, estimatedDays: '3-4 أيام' },
  { id: '18', fromCountry: 'EG', toCountry: 'SA', carrier: 'dhl', basePrice: 340, pricePerKg: 75, estimatedDays: '2-3 أيام' },
];

export const FALLBACK_SHIPPING_RATES = {
  aramex: { basePrice: 280, pricePerKg: 65, estimatedDays: '6-9 أيام' },
  fedex: { basePrice: 380, pricePerKg: 85, estimatedDays: '4-6 أيام' },
  dhl: { basePrice: 480, pricePerKg: 105, estimatedDays: '3-5 أيام' },
};

/**
 * Converts shipping rates to an Excel/CSV format string
 */
export function exportRatesToCsv(rates: ShippingRate[]): string {
  const headers = ['id', 'fromCountry', 'toCountry', 'carrier', 'basePrice', 'pricePerKg', 'estimatedDays'];
  const rows = rates.map(rate => [
    rate.id,
    rate.fromCountry,
    rate.toCountry,
    rate.carrier,
    rate.basePrice,
    rate.pricePerKg,
    rate.estimatedDays
  ]);
  
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
}

/**
 * Parses an Excel/CSV format string into shipping rates.
 * Gracefully handles missing values and invalid numbers.
 */
export function parseCsvToRates(csvContent: string): ShippingRate[] {
  const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  const rates: ShippingRate[] = [];
  
  for (let i = 1; i < lines.length; i++) {
    // Parse CSV line fully considering quoted commas if any, but clean simple parse works since our fields don't have commas
    const line = lines[i];
    const cells = line.split(',').map(cell => {
      let val = cell.trim();
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1).replace(/""/g, '"');
      }
      return val;
    });

    if (cells.length >= 6) {
      const id = cells[0] || `rate_${Date.now()}_${i}`;
      const fromCountry = cells[1]?.toUpperCase() || 'SA';
      const toCountry = cells[2]?.toUpperCase() || 'AE';
      const carrier = (cells[3]?.toLowerCase() || 'aramex') as 'aramex' | 'fedex' | 'dhl';
      const basePrice = parseFloat(cells[4]) || 40;
      const pricePerKg = parseFloat(cells[5]) || 10;
      const estimatedDays = cells[6] || '4-6 أيام';

      rates.push({
        id,
        fromCountry,
        toCountry,
        carrier,
        basePrice,
        pricePerKg,
        estimatedDays
      });
    }
  }

  return rates;
}

export const DEFAULT_COUNTRY_ZONES: CountryZone[] = [
  { countryCode: 'SA', zone: '1' },
  { countryCode: 'AE', zone: '1' },
  { countryCode: 'KW', zone: '1' },
  { countryCode: 'QA', zone: '1' },
  { countryCode: 'BH', zone: '1' },
  { countryCode: 'OM', zone: '1' },
  { countryCode: 'EG', zone: '2' },
  { countryCode: 'JO', zone: '2' },
  { countryCode: 'US', zone: '3' },
  { countryCode: 'CA', zone: '3' },
  { countryCode: 'ES', zone: '4' },
  { countryCode: 'IT', zone: '4' },
  { countryCode: 'FR', zone: '4' },
  { countryCode: 'DE', zone: '4' },
  { countryCode: 'BE', zone: '4' },
];

export const DEFAULT_ZONE_RATES: ZoneRate[] = [
  // Zone 1 -> Zone 2 (e.g. الخليج إلى مصر والأردن)
  { id: 'zr_1', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 0.5, price: 90, estimatedDays: '5-7 أيام' },
  { id: 'zr_2', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 1.0, price: 130, estimatedDays: '5-7 أيام' },
  { id: 'zr_3', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 2.0, price: 170, estimatedDays: '5-7 أيام' },
  { id: 'zr_4', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 5.0, price: 290, estimatedDays: '5-7 أيام' },
  { id: 'zr_5', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 10.0, price: 470, estimatedDays: '5-7 أيام' },
  { id: 'zr_6', fromZone: '1', toZone: '2', carrier: 'aramex', weightLimit: 20.0, price: 830, estimatedDays: '5-7 أيام' },

  { id: 'zr_7', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 0.5, price: 140, estimatedDays: '3-4 أيام' },
  { id: 'zr_8', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 1.0, price: 190, estimatedDays: '3-4 أيام' },
  { id: 'zr_9', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 2.0, price: 240, estimatedDays: '3-4 أيام' },
  { id: 'zr_10', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 5.0, price: 390, estimatedDays: '3-4 أيام' },
  { id: 'zr_11', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 10.0, price: 620, estimatedDays: '3-4 أيام' },
  { id: 'zr_12', fromZone: '1', toZone: '2', carrier: 'fedex', weightLimit: 20.0, price: 1080, estimatedDays: '3-4 أيام' },

  { id: 'zr_13', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 0.5, price: 180, estimatedDays: '2-3 أيام' },
  { id: 'zr_14', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 1.0, price: 240, estimatedDays: '2-3 أيام' },
  { id: 'zr_15', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 2.0, price: 310, estimatedDays: '2-3 أيام' },
  { id: 'zr_16', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 5.0, price: 490, estimatedDays: '2-3 أيام' },
  { id: 'zr_17', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 10.0, price: 790, estimatedDays: '2-3 أيام' },
  { id: 'zr_18', fromZone: '1', toZone: '2', carrier: 'dhl', weightLimit: 20.0, price: 1390, estimatedDays: '2-3 أيام' },

  // Zone 1 -> Zone 3 (e.g. الخليج إلى أمريكا وكندا)
  { id: 'zr_19', fromZone: '1', toZone: '3', carrier: 'aramex', weightLimit: 1.0, price: 290, estimatedDays: '7-10 أيام' },
  { id: 'zr_20', fromZone: '1', toZone: '3', carrier: 'aramex', weightLimit: 5.0, price: 590, estimatedDays: '7-10 أيام' },
  { id: 'zr_21', fromZone: '1', toZone: '3', carrier: 'aramex', weightLimit: 10.0, price: 920, estimatedDays: '7-10 أيام' },
  { id: 'zr_22', fromZone: '1', toZone: '3', carrier: 'fedex', weightLimit: 1.0, price: 380, estimatedDays: '4-5 أيام' },
  { id: 'zr_23', fromZone: '1', toZone: '3', carrier: 'fedex', weightLimit: 5.0, price: 760, estimatedDays: '4-5 أيام' },
  { id: 'zr_24', fromZone: '1', toZone: '3', carrier: 'fedex', weightLimit: 10.0, price: 1220, estimatedDays: '4-5 أيام' },
  { id: 'zr_25', fromZone: '1', toZone: '3', carrier: 'dhl', weightLimit: 1.0, price: 490, estimatedDays: '3-4 أيام' },
  { id: 'zr_26', fromZone: '1', toZone: '3', carrier: 'dhl', weightLimit: 5.0, price: 980, estimatedDays: '3-4 أيام' },
  { id: 'zr_27', fromZone: '1', toZone: '3', carrier: 'dhl', weightLimit: 10.0, price: 1540, estimatedDays: '3-4 أيام' },

  // Zone 1 -> Zone 1 (شحن داخلي أو بين دول الخليج)
  { id: 'zr_28', fromZone: '1', toZone: '1', carrier: 'aramex', weightLimit: 1.0, price: 45, estimatedDays: '2-3 أيام' },
  { id: 'zr_29', fromZone: '1', toZone: '1', carrier: 'aramex', weightLimit: 5.0, price: 85, estimatedDays: '2-3 أيام' },
  { id: 'zr_30', fromZone: '1', toZone: '1', carrier: 'aramex', weightLimit: 10.0, price: 135, estimatedDays: '2-3 أيام' },
  { id: 'zr_31', fromZone: '1', toZone: '1', carrier: 'fedex', weightLimit: 1.0, price: 65, estimatedDays: '1-2 يوم' },
  { id: 'zr_32', fromZone: '1', toZone: '1', carrier: 'fedex', weightLimit: 5.0, price: 115, estimatedDays: '1-2 يوم' },
  { id: 'zr_33', fromZone: '1', toZone: '1', carrier: 'fedex', weightLimit: 10.0, price: 175, estimatedDays: '1-2 يوم' },
  { id: 'zr_34', fromZone: '1', toZone: '1', carrier: 'dhl', weightLimit: 1.0, price: 95, estimatedDays: '1 يوم' },
  { id: 'zr_35', fromZone: '1', toZone: '1', carrier: 'dhl', weightLimit: 5.0, price: 165, estimatedDays: '1 يوم' },
  { id: 'zr_36', fromZone: '1', toZone: '1', carrier: 'dhl', weightLimit: 10.0, price: 245, estimatedDays: '1 يوم' },
  // Fastlo Zone 1 -> Zone 1
  { id: 'zr_37', fromZone: '1', toZone: '1', carrier: 'fastlo', weightLimit: 1.0, price: 35, estimatedDays: '1-3 أيام' },
  { id: 'zr_38', fromZone: '1', toZone: '1', carrier: 'fastlo', weightLimit: 5.0, price: 55, estimatedDays: '1-3 أيام' },
  { id: 'zr_39', fromZone: '1', toZone: '1', carrier: 'fastlo', weightLimit: 10.0, price: 75, estimatedDays: '1-3 أيام' },
];

/**
 * Converts CountryZone mappings to CSV format
 */
export function exportCountryZonesToCsv(zones: CountryZone[]): string {
  const headers = ['countryCode', 'zone'];
  const rows = zones.map(z => [z.countryCode, z.zone]);
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
}

/**
 * Parses CountryZone CSV content
 */
export function parseCsvToCountryZones(csvContent: string): CountryZone[] {
  const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  const zones: CountryZone[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const cells = line.split(',').map(cell => {
      let val = cell.trim();
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1).replace(/""/g, '"');
      }
      return val;
    });

    if (cells.length >= 2) {
      const countryCode = cells[0]?.toUpperCase() || '';
      const zone = cells[1] || '';
      if (countryCode && zone) {
        zones.push({ countryCode, zone });
      }
    }
  }
  return zones;
}

/**
 * Converts ZoneRate items to CSV format
 */
export function exportZoneRatesToCsv(rates: ZoneRate[]): string {
  const headers = ['id', 'fromZone', 'toZone', 'carrier', 'weightLimit', 'price', 'estimatedDays'];
  const rows = rates.map(r => [r.id, r.fromZone, r.toZone, r.carrier, r.weightLimit, r.price, r.estimatedDays]);
  return [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
  ].join('\n');
}

/**
 * Parses ZoneRate CSV content
 */
export function parseCsvToZoneRates(csvContent: string): ZoneRate[] {
  const lines = csvContent.split(/\r?\n/).filter(line => line.trim().length > 0);
  if (lines.length < 2) return [];

  const rates: ZoneRate[] = [];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const cells = line.split(',').map(cell => {
      let val = cell.trim();
      if (val.startsWith('"') && val.endsWith('"')) {
        val = val.substring(1, val.length - 1).replace(/""/g, '"');
      }
      return val;
    });

    if (cells.length >= 5) {
      const id = cells[0] || `zr_${Date.now()}_${i}`;
      const fromZone = cells[1] || '';
      const toZone = cells[2] || '';
      const carrier = cells[3]?.toLowerCase() || 'aramex';
      const weightLimit = parseFloat(cells[4]) || 1.0;
      const price = parseFloat(cells[5]) || 50;
      const estimatedDays = cells[6] || '4-6 أيام';

      if (fromZone && toZone) {
        rates.push({
          id,
          fromZone,
          toZone,
          carrier,
          weightLimit,
          price,
          estimatedDays
        });
      }
    }
  }
  return rates;
}
