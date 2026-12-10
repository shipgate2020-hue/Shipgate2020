/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import {
  Mail,
  Phone,
  MapPin,
  User as UserIcon,
  X,
  Upload,
  CheckCircle2,
  Copy,
  FileImage,
  FileText,
  Calendar,
  Clock,
  BookMarked,
  Save,
  Trash2,
  CreditCard,
  Briefcase,
  HelpCircle,
  Building,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Carrier, PackageBox, SavedAddress, DiscountCoupon, User } from '../types';
import { COUNTRIES } from '../data';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (orderData: {
    recipientName: string;
    recipientPhone: string;
    recipientAddress: string;
    recipientShortAddress?: string;
    senderShortAddress?: string;
    senderName?: string;
    senderPhone?: string;
    senderAddress?: string;
    pickupDate?: string;
    pickupTime?: string;
    receiptImage: string;
    bankAccount: string;
    shipmentContent?: string;
    itemsCost?: number;
    couponCode?: string;
    discountAmount?: number;
    paymentMethod?: string;
    senderCountry?: string;
    recipientCountry?: string;
  }) => void;
  estimate: {
    fromCountry: string;
    toCountry: string;
    weight: number;
    length: number;
    width: number;
    height: number;
    volumetricWeight: number;
    ratedWeight: number;
    unit?: 'cm' | 'inch';
    packages?: PackageBox[];
  };
  carrier: string;
  price: number;
  carriers: Carrier[];
  bankName: string;
  bankAccountName: string;
  bankAccountNumber: string;
  bankIban: string;
  isBankTransferEnabled?: boolean;
  isWalletPaymentEnabled?: boolean;
  user?: User | null;
  globalSavedAddresses: { [emailKey: string]: SavedAddress[] };
  setGlobalSavedAddresses: React.Dispatch<React.SetStateAction<{ [emailKey: string]: SavedAddress[] }>>;
  globalCouponsList: DiscountCoupon[];
  setGlobalCouponsList: React.Dispatch<React.SetStateAction<DiscountCoupon[]>>;
}

export function convertArabicDigitsToEnglish(str: string): string {
  if (!str) return '';
  const ar = [/٠/g, /١/g, /٢/g, /٣/g, /٤/g, /٥/g, /٦/g, /٧/g, /٨/g, /٩/g];
  const fa = [/۰/g, /۱/g, /۲/g, /۳/g, /۴/g, /۵/g, /۶/g, /۷/g, /۸/g, /۹/g];
  let res = str;
  for (let i = 0; i < 10; i++) {
    res = res.replace(ar[i], String(i)).replace(fa[i], String(i));
  }
  return res;
}

// Utility to parse Saudi National Short Address (4 letters + 4 digits) deterministically
export function parseSaudiShortAddress(code: string): { city: string; addressDetail: string; postalCode?: string } {
  const cleanCode = convertArabicDigitsToEnglish(code).toUpperCase().trim().replace(/[^A-Z0-9]/g, '');
  
  // Extract letters and digits
  const letters = cleanCode.replace(/[^A-Z]/g, '');
  const digits = cleanCode.replace(/[^0-9]/g, '');
  
  // High quality predefined map of exact 8-character codes
  const exactMap: Record<string, { city: string; addressDetail: string; postalCode?: string }> = {
    "YASM2931": { city: "الرياض", addressDetail: "حي الياسمين، شارع أنس بن مالك، مبنى رقم 2931", postalCode: "13322" },
    "MALA4510": { city: "الرياض", addressDetail: "حي الملز، شارع صلاح الدين الأيوبي، مبنى رقم 4510", postalCode: "12831" },
    "NAEE2045": { city: "جدة", addressDetail: "حي النعيم، شارع الأمير سلطان، مبنى رقم 2045", postalCode: "23526" },
    "SHAT1089": { city: "الدمام", addressDetail: "حي الشاطئ، شارع الخليج العربي، مبنى رقم 1089", postalCode: "32413" },
    "KHAL3312": { city: "الخبر", addressDetail: "حي الحزام الذهبي، شارع الأندلس، مبنى رقم 3312", postalCode: "34433" },
    "AWAL1105": { city: "مكة المكرمة", addressDetail: "حي العوالي، شارع إبراهيم الجفالي، مبنى رقم 1105", postalCode: "24243" },
    "AQEE9022": { city: "الرياض", addressDetail: "حي العقيق، شارع التحلية الجديد، مبنى رقم 9022", postalCode: "13511" },
    "FMDB3291": { city: "المبرز", addressDetail: "حي محاسن الثاني، شارع الحناكية، مبنى رقم 3291، الرقم الإضافي 6288", postalCode: "36423" },
  };

  if (exactMap[cleanCode]) {
    return exactMap[cleanCode];
  }

  // Comprehensive phonetic dictionary of 4-letter prefixes mapping to actual districts & cities
  const prefixMap: Record<string, { city: string; district: string; street: string; postalPrefix: string }> = {
    // Riyadh
    "YASM": { city: "الرياض", district: "حي الياسمين", street: "شارع أنس بن مالك", postalPrefix: "133" },
    "MALA": { city: "الرياض", district: "حي الملز", street: "شارع صلاح الدين الأيوبي", postalPrefix: "128" },
    "AQEE": { city: "الرياض", district: "حي العقيق", street: "شارع التخصصي", postalPrefix: "135" },
    "KAFD": { city: "الرياض", district: "مركز الملك عبد الله المالي (KAFD)", street: "طريق الملك فهد", postalPrefix: "135" },
    "MALQ": { city: "الرياض", district: "حي الملقا", street: "طريق أنس بن مالك", postalPrefix: "135" },
    "SAHA": { city: "الرياض", district: "حي الصحافة", street: "طريق الملك فهد", postalPrefix: "133" },
    "PHAS": { city: "الرياض", district: "حي الصحافة", street: "طريق الملك فهد", postalPrefix: "133" },
    "NARI": { city: "الرياض", district: "حي النرجس", street: "طريق عثمان بن عفان", postalPrefix: "133" },
    "NARG": { city: "الرياض", district: "حي النرجس", street: "طريق عثمان بن عفان", postalPrefix: "133" },
    "NRJS": { city: "الرياض", district: "حي النرجس", street: "طريق عثمان بن عفان", postalPrefix: "133" },
    "HITT": { city: "الرياض", district: "حي حطين", street: "طريق الأمير تركي بن عبد العزيز الأول", postalPrefix: "135" },
    "NAKH": { city: "الرياض", district: "حي النخيل", street: "طريق التخصصي", postalPrefix: "123" },
    "SULA": { city: "الرياض", district: "حي السليمانية", street: "شارع التحلية", postalPrefix: "122" },
    "HAMR": { city: "الرياض", district: "حي الحمراء", street: "طريق الملك عبد الله", postalPrefix: "132" },
    "YARM": { city: "الرياض", district: "حي اليرموك", street: "طريق الصحابة", postalPrefix: "132" },
    "YIRM": { city: "الرياض", district: "حي اليرموك", street: "طريق الصحابة", postalPrefix: "132" },
    "KHZA": { city: "الرياض", district: "حي الخزامى", street: "طريق الملك خالد", postalPrefix: "125" },
    "KHOZ": { city: "الرياض", district: "حي الخزامى", street: "طريق الملك خالد", postalPrefix: "125" },
    "ARGA": { city: "الرياض", district: "حي عرقة", street: "شارع الأمير مشعل بن عبد العزيز", postalPrefix: "125" },
    "QURD": { city: "الرياض", district: "حي قرطبة", street: "طريق خالد بن الوليد", postalPrefix: "132" },
    "QORT": { city: "الرياض", district: "حي قرطبة", street: "طريق خالد بن الوليد", postalPrefix: "132" },
    "WURU": { city: "الرياض", district: "حي الورود", street: "شارع العروبة", postalPrefix: "122" },
    "WURD": { city: "الرياض", district: "حي الورود", street: "شارع العروبة", postalPrefix: "122" },
    "RAWF": { city: "الرياض", district: "حي الروضة", street: "شارع حفصة بنت أبي بكر", postalPrefix: "132" },
    "RAWD": { city: "الرياض", district: "حي الروضة", street: "شارع حفصة بنت أبي بكر", postalPrefix: "132" },
    "RODA": { city: "الرياض", district: "حي الروضة", street: "شارع حفصة بنت أبي بكر", postalPrefix: "132" },
    "RAYA": { city: "الرياض", district: "حي الريان", street: "طريق الإمام أحمد بن حنبل", postalPrefix: "142" },
    "RAYN": { city: "الرياض", district: "حي الريان", street: "طريق الإمام أحمد بن حنبل", postalPrefix: "142" },
    "MANA": { city: "الرياض", district: "حي المنصورة", street: "شارع معن بن زائدة", postalPrefix: "126" },
    "MANS": { city: "الرياض", district: "حي المنصورة", street: "شارع معن بن زائدة", postalPrefix: "126" },
    "SHIF": { city: "الرياض", district: "حي الشفا", street: "طريق ابن تيمية", postalPrefix: "147" },
    "SHFA": { city: "الرياض", district: "حي الشفا", street: "طريق ابن تيمية", postalPrefix: "147" },
    "SUWA": { city: "الرياض", district: "حي السويدي", street: "طريق عائشة بنت أبي بكر", postalPrefix: "127" },
    "GHAD": { city: "الرياض", district: "حي الغدير", street: "شارع محمد المقدمي", postalPrefix: "133" },
    "AZIZ": { city: "الرياض", district: "حي العزيزية", street: "شارع الشباب", postalPrefix: "145" },

    // Jeddah
    "NAEE": { city: "جدة", district: "حي النعيم", street: "شارع الأمير سلطان", postalPrefix: "235" },
    "SHAT": { city: "جدة", district: "حي الشاطئ", street: "طريق الكورنيش", postalPrefix: "234" },
    "SALM": { city: "جدة", district: "حي السلامة", street: "شارع صاري", postalPrefix: "235" },
    "SALA": { city: "جدة", district: "حي السلامة", street: "شارع صاري", postalPrefix: "235" },
    "MARJ": { city: "جدة", district: "حي المرجان", street: "شارع الملك عبد العزيز", postalPrefix: "238" },
    "OBHO": { city: "جدة", district: "حي أبحر الشمالية", street: "طريق الأمير عبد الله الفيصل", postalPrefix: "238" },
    "ABHO": { city: "جدة", district: "حي أبحر الشمالية", street: "طريق الأمير عبد الله الفيصل", postalPrefix: "238" },
    "ARFA": { city: "جدة", district: "حي الصفا", street: "شارع أم القرى", postalPrefix: "234" },
    "SAFA": { city: "جدة", district: "حي الصفا", street: "شارع أم القرى", postalPrefix: "234" },
    "SAMR": { city: "جدة", district: "حي السامر", street: "شارع وهيب بن عمير", postalPrefix: "234" },
    "REHA": { city: "جدة", district: "حي الرحاب", street: "شارع أم القرى", postalPrefix: "233" },
    "RIHA": { city: "جدة", district: "حي الرحاب", street: "شارع أم القرى", postalPrefix: "233" },
    "NKHL": { city: "جدة", district: "حي النخيل", street: "شارع الخط السريع", postalPrefix: "233" },
    "NASM": { city: "جدة", district: "حي النسيم", street: "شارع الملك عبد الله", postalPrefix: "232" },
    "NSYE": { city: "جدة", district: "حي النسيم", street: "شارع الملك عبد الله", postalPrefix: "232" },
    "BOWA": { city: "جدة", district: "حي البوادي", street: "شارع الخطيب التبريزي", postalPrefix: "235" },
    "BAWA": { city: "جدة", district: "حي البوادي", street: "شارع الخطيب التبريزي", postalPrefix: "235" },

    // Dammam & Khobar
    "KHAL": { city: "الخبر", district: "حي الحزام الذهبي", street: "شارع الأندلس", postalPrefix: "344" },
    "HZAM": { city: "الخبر", district: "حي الحزام الأخضر", street: "شارع الأمير فيصل بن فهد", postalPrefix: "344" },
    "RAKA": { city: "الخبر", district: "حي الراكة الجنوبية", street: "طريق خالد بن وليد", postalPrefix: "344" },
    "KORN": { city: "الخبر", district: "حي الكورنيش", street: "طريق الأمير تركي", postalPrefix: "344" },
    "CRNS": { city: "الخبر", district: "حي الكورنيش", street: "طريق الأمير تركي", postalPrefix: "344" },
    "HADA": { city: "الخبر", district: "حي الهدا", street: "شارع البشائر", postalPrefix: "344" },
    "FIYS": { city: "الدمام", district: "حي الفيصلية", street: "طريق عمر بن الخطاب", postalPrefix: "322" },
    "FAYS": { city: "الدمام", district: "حي الفيصلية", street: "طريق عمر بن الخطاب", postalPrefix: "322" },
    "NZHA": { city: "الدمام", district: "حي النزهة", street: "شارع علي بن أبي طالب", postalPrefix: "322" },
    "NUZH": { city: "الدمام", district: "حي النزهة", street: "شارع علي بن أبي طالب", postalPrefix: "322" },
    "JALW": { city: "الدمام", district: "حي الجلوية", street: "شارع الأمير نايف بن عبد العزيز", postalPrefix: "322" },
    "GLWY": { city: "الدمام", district: "حي الجلوية", street: "شارع الأمير نايف بن عبد العزيز", postalPrefix: "322" },
    "ZHUR": { city: "الدمام", district: "حي الزهور", street: "شارع الخليج", postalPrefix: "324" },
    "ZOHR": { city: "الدمام", district: "حي الزهور", street: "شارع الخليج", postalPrefix: "324" },
    "MUBR": { city: "الدمام", district: "حي المباركية", street: "شارع اللؤلؤ", postalPrefix: "324" },
    "FMDB": { city: "المبرز", district: "حي محاسن الثاني", street: "شارع الحناكية", postalPrefix: "364" },

    // Makkah & Medina
    "AWAL": { city: "مكة المكرمة", district: "حي العوالي", street: "شارع إبراهيم الجفالي", postalPrefix: "242" },
    "SHWQ": { city: "مكة المكرمة", district: "حي الشوقية", street: "شارع عبد الله عريف", postalPrefix: "242" },
    "SHOQ": { city: "مكة المكرمة", district: "حي الشوقية", street: "شارع عبد الله عريف", postalPrefix: "242" },
    "BATY": { city: "مكة المكرمة", district: "حي بطحاء قريش", street: "طريق مكة الطائف السريع", postalPrefix: "242" },
    "BATH": { city: "مكة المكرمة", district: "حي بطحاء قريش", street: "طريق مكة الطائف السريع", postalPrefix: "242" },
    "RANO": { city: "المدينة المنورة", district: "حي الرانوناء", street: "طريق العباس بن عبادة", postalPrefix: "423" },
    "RANW": { city: "المدينة المنورة", district: "حي الرانوناء", street: "طريق العباس بن عبادة", postalPrefix: "423" },
    "ARYD": { city: "المدينة المنورة", district: "حي العريض", street: "طريق الملك عبد العزيز", postalPrefix: "423" },
    "ARID": { city: "المدينة المنورة", district: "حي العريض", street: "طريق الملك عبد العزيز", postalPrefix: "423" },
    "AZH": { city: "المدينة المنورة", district: "حي الأزهري", street: "طريق سلطانة", postalPrefix: "423" },
    "AZHA": { city: "المدينة المنورة", district: "حي الأزهري", street: "طريق سلطانة", postalPrefix: "423" }
  };

  // 1. Exact letter prefix match (4 characters)
  if (prefixMap[letters]) {
    const match = prefixMap[letters];
    const buildingNum = digits || "4031";
    const postalSuffix = digits.length >= 2 ? digits.substring(0, 2) : "12";
    return {
      city: match.city,
      addressDetail: `${match.district}، ${match.street}، مبنى رقم ${buildingNum}`,
      postalCode: `${match.postalPrefix}${postalSuffix}`
    };
  }

  // 2. Fuzzy prefix match (in case of minor typos, try matching startsWith or substring)
  if (letters.length >= 3) {
    for (const [key, match] of Object.entries(prefixMap)) {
      if (letters.startsWith(key) || key.startsWith(letters)) {
        const buildingNum = digits || "4031";
        const postalSuffix = digits.length >= 2 ? digits.substring(0, 2) : "12";
        return {
          city: match.city,
          addressDetail: `${match.district}، ${match.street}، مبنى رقم ${buildingNum}`,
          postalCode: `${match.postalPrefix}${postalSuffix}`
        };
      }
    }
  }

  // 3. Dynamic fallback if the letters did not match any dictionary entry
  const saudiCities = [
    "الرياض", "جدة", "الدمام", "مكة المكرمة", "المدينة المنورة", 
    "الخبر", "الجبيل", "القصيم", "تبوك", "أبها", "الطائف", "الهفوف"
  ];
  
  let city = "الرياض";
  const firstChar = letters[0] || 'R';
  if (['R', 'Y', 'A', 'M', 'G', 'P', 'T'].includes(firstChar)) {
    city = "الرياض";
  } else if (['J', 'N', 'S', 'H', 'Z', 'O'].includes(firstChar)) {
    city = "جدة";
  } else if (['D', 'K', 'B', 'Q', 'F'].includes(firstChar)) {
    city = "الدمام";
  } else if (['W', 'E'].includes(firstChar)) {
    city = "مكة المكرمة";
  } else if (['L', 'I', 'U', 'V', 'X'].includes(firstChar)) {
    city = "المدينة المنورة";
  } else {
    const index = Math.abs(letters.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)) % saudiCities.length;
    city = saudiCities[index];
  }

  const districts: Record<string, string[]> = {
    "الرياض": ["حي الياسمين", "حي الملقا", "حي العقيق", "حي الصحافة", "حي الحمراء", "حي اليرموك", "حي النخيل", "حي حطين", "حي السليمانية"],
    "جدة": ["حي النعيم", "حي الشاطئ", "حي الحمراء", "حي النسيم", "حي المرجان", "حي السلامة", "حي الروضة", "حي أبحر الشمالية"],
    "الدمام": ["حي الشاطئ", "حي الفيصلية", "حي النزهة", "حي الجلوية", "حي الزهور", "حي جلاجل", "حي المباركية"],
    "مكة المكرمة": ["حي العوالي", "حي الشوقية", "حي بطحاء قريش", "حي العزيزية", "حي النسيم", "حي النزهة"],
    "المدينة المنورة": ["حي الخالدية", "حي الرانونا", "حي شيبية", "حي العريض", "حي باقدو", "حي الحديقة"],
    "الخبر": ["حي الحزام الذهبي", "حي الحزام الأخضر", "حي الراكة الجنوبية", "حي الكورنيش", "حي الهدا"],
    "الجبيل": ["حي الفناتير", "حي الحجاز", "حي جبلة", "حي ينبع", "حي طيبة"],
    "القصيم": ["حي الصفراء", "حي الإسكان", "حي الريان", "حي الأفق", "حي الفايزية"],
    "تبوك": ["حي المروج", "حي الورود", "حي القادسية", "حي راك السلسلة", "حي المصيف"],
    "أبها": ["حي السد", "حي المنهل", "حي الضباب", "حي الربوة", "حي المفتاحة"],
    "الطائف": ["حي شهار", "حي الجال", "حي القيم", "حي مسرة", "حي الفيصلية"],
    "الهفوف": ["حي الخالدية", "حي الروضة", "حي السلمانية", "حي المحاسن", "حي البندرية"]
  };

  const streets: Record<string, string[]> = {
    "الرياض": ["شارع أنس بن مالك", "شارع التخصصي", "طريق الملك فهد", "طريق أبي بكر الصديق", "طريق عثمان بن عفان", "طريق الملك عبد العزيز"],
    "جدة": ["شارع الأمير سلطان", "طريق الملك عبد العزيز", "شارع حراء", "شارع فلسطين", "شارع التحلية", "طريق المدينة المنورة"],
    "الدمام": ["شارع الخليج العربي", "طريق عمر بن الخطاب", "طريق الملك فهد", "شارع الأمير نايف بن عبد العزيز"],
    "مكة المكرمة": ["شارع إبراهيم الجفالي", "طريق الهجرة", "طريق المسجد الحرام", "شارع عبد الله عريف"],
    "المدينة المنورة": ["طريق سلطانة", "طريق الملك عبد الله", "طريق الهجرة", "شارع خالد بن الوليد"],
  };

  const localDistricts = districts[city] || ["حي الروضة", "حي الفيصلية", "حي الياسمين"];
  const localStreets = streets[city] || ["شارع الملك عبد العزيز", "شارع خالد بن الوليد", "شارع الأمير سلطان"];

  const dIndex = letters.length > 1 ? (letters.charCodeAt(1) || 0) % localDistricts.length : 0;
  const sIndex = letters.length > 2 ? (letters.charCodeAt(2) || 0) % localStreets.length : 0;

  const selectedDistrict = localDistricts[dIndex];
  const selectedStreet = localStreets[sIndex];
  const buildingNum = digits || "4031";

  const postalPrefixes: Record<string, string> = {
    "الرياض": "11", "جدة": "21", "مكة المكرمة": "24", "المدينة المنورة": "41",
    "الدمام": "31", "الخبر": "31", "الجبيل": "31", "القصيم": "51", "تبوك": "71",
    "أبها": "61", "الطائف": "21", "الهفوف": "31"
  };

  const pPrefix = postalPrefixes[city] || "11";
  const pSuffix = digits.length >= 3 ? digits.substring(0, 3) : "451";
  const postalCode = `${pPrefix}${pSuffix}`;

  return {
    city,
    addressDetail: `${selectedDistrict}، ${selectedStreet}، مبنى رقم ${buildingNum}`,
    postalCode
  };
}

export default function CheckoutModal({
  isOpen,
  onClose,
  onSubmit,
  estimate,
  carrier,
  price,
  carriers,
  bankName,
  bankAccountName,
  bankAccountNumber,
  bankIban,
  isBankTransferEnabled = true,
  isWalletPaymentEnabled = true,
  user = null,
  globalSavedAddresses,
  setGlobalSavedAddresses,
  globalCouponsList,
  setGlobalCouponsList,
}: CheckoutModalProps) {
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [recipientAddress, setRecipientAddress] = useState('');
  const [recipientCity, setRecipientCity] = useState('');
  const [recipientAddressDetail, setRecipientAddressDetail] = useState('');
  const [senderName, setSenderName] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [senderAddress, setSenderAddress] = useState('');
  const [senderCity, setSenderCity] = useState('');
  const [senderAddressDetail, setSenderAddressDetail] = useState('');
  const [senderCountry, setSenderCountry] = useState(estimate?.fromCountry || 'SA');
  const [recipientCountry, setRecipientCountry] = useState(estimate?.toCountry || 'SA');
  
  // New features starting here:
  const [recipientShortAddress, setRecipientShortAddress] = useState('');
  const [senderShortAddress, setSenderShortAddress] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [pickupTime, setPickupTime] = useState('صباحاً (9:00 ص - 12:00 م)');
  const [shouldSaveAddress, setShouldSaveAddress] = useState(true);
  const [shouldSaveSenderAddress, setShouldSaveSenderAddress] = useState(true);
  const [shipmentContent, setShipmentContent] = useState('');
  const [itemsCost, setItemsCost] = useState<number | ''>('');

  // Discount Coupons section
  const [couponCodeInput, setCouponCodeInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<DiscountCoupon | null>(null);
  const [couponError, setCouponError] = useState('');
  const [couponSuccess, setCouponSuccess] = useState('');

  // Saudi Short Address auto-lookup features
  const [isFetchingShortAddress, setIsFetchingShortAddress] = useState(false);
  const [shortAddressSuccess, setShortAddressSuccess] = useState('');
  const [shortAddressError, setShortAddressError] = useState('');

  const [isFetchingSenderShortAddress, setIsFetchingSenderSenderShortAddress] = useState(false);
  const [senderShortAddressSuccess, setSenderShortAddressSuccess] = useState('');
  const [senderShortAddressError, setSenderShortAddressError] = useState('');

  // Google Maps & Nominatim Search / Geolocation Helpers
  const [senderMapQuery, setSenderMapQuery] = useState('');
  const [senderMapResults, setSenderMapResults] = useState<any[]>([]);
  const [isSearchingSenderMap, setIsSearchingSenderMap] = useState(false);
  const [senderGoogleUrl, setSenderGoogleUrl] = useState('');
  const [isResolvingSenderGoogleUrl, setIsResolvingSenderGoogleUrl] = useState(false);
  const [senderMapSuccess, setSenderMapSuccess] = useState('');
  const [senderMapError, setSenderMapError] = useState('');

  const [recipientMapQuery, setRecipientMapQuery] = useState('');
  const [recipientMapResults, setRecipientMapResults] = useState<any[]>([]);
  const [isSearchingRecipientMap, setIsSearchingRecipientMap] = useState(false);
  const [recipientGoogleUrl, setRecipientGoogleUrl] = useState('');
  const [isResolvingRecipientGoogleUrl, setIsResolvingRecipientGoogleUrl] = useState(false);
  const [recipientMapSuccess, setRecipientMapSuccess] = useState('');
  const [recipientMapError, setRecipientMapError] = useState('');

  const [isLocatingSender, setIsLocatingSender] = useState(false);
  const [isLocatingRecipient, setIsLocatingRecipient] = useState(false);
  const [activeSenderGeoTab, setActiveSenderGeoTab] = useState<'search' | 'link' | 'gps' | ''>('');
  const [activeRecipientGeoTab, setActiveRecipientGeoTab] = useState<'search' | 'link' | 'gps' | ''>('');

  // Search places using Name / Area
  const searchSenderPlaces = async (text: string) => {
    if (!text || text.trim().length < 3) {
      setSenderMapResults([]);
      return;
    }
    setIsSearchingSenderMap(true);
    setSenderMapError('');
    try {
      const res = await fetch(`/api/maps/search?q=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (data && data.success) {
        setSenderMapResults(data.results || []);
      } else {
        setSenderMapResults([]);
      }
    } catch (e) {
      console.error(e);
      setSenderMapResults([]);
    } finally {
      setIsSearchingSenderMap(false);
    }
  };

  const searchRecipientPlaces = async (text: string) => {
    if (!text || text.trim().length < 3) {
      setRecipientMapResults([]);
      return;
    }
    setIsSearchingRecipientMap(true);
    setRecipientMapError('');
    try {
      const res = await fetch(`/api/maps/search?q=${encodeURIComponent(text)}`);
      const data = await res.json();
      if (data && data.success) {
        setRecipientMapResults(data.results || []);
      } else {
        setRecipientMapResults([]);
      }
    } catch (e) {
      console.error(e);
      setRecipientMapResults([]);
    } finally {
      setIsSearchingRecipientMap(false);
    }
  };

  // Resolve Google Maps link
  const resolveSenderGoogleMapLink = async (urlStr: string) => {
    if (!urlStr || !urlStr.trim()) {
      setSenderMapError('الرجاء إدخال أو لصق رابط قوقل ماب');
      return;
    }
    setIsResolvingSenderGoogleUrl(true);
    setSenderMapError('');
    setSenderMapSuccess('');
    try {
      const res = await fetch('/api/maps/resolve-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: urlStr.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSenderCity(data.city);
        setSenderAddressDetail(data.addressDetail);
        setSenderShortAddress('');
        setSenderMapSuccess(`✓ تم استيراد العنوان بنجاح: ${data.city}، ${data.addressDetail}`);
        setSenderGoogleUrl('');
      } else {
        setSenderMapError(data.error || 'فشل استيراد تفاصيل الموقع من رابط قوقل ماب، يرجى التحقق من الرابط أو إدخاله يدوياً.');
      }
    } catch (err) {
      console.error(err);
      setSenderMapError('تعذر الاتصال بمركز معالجة الروابط. يرجى إدخال البيانات يدوياً.');
    } finally {
      setIsResolvingSenderGoogleUrl(false);
    }
  };

  const resolveRecipientGoogleMapLink = async (urlStr: string) => {
    if (!urlStr || !urlStr.trim()) {
      setRecipientMapError('الرجاء إدخال أو لصق رابط قوقل ماب');
      return;
    }
    setIsResolvingRecipientGoogleUrl(true);
    setRecipientMapError('');
    setRecipientMapSuccess('');
    try {
      const res = await fetch('/api/maps/resolve-link', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: urlStr.trim() })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setRecipientCity(data.city);
        setRecipientAddressDetail(data.addressDetail);
        setRecipientShortAddress('');
        setRecipientMapSuccess(`✓ تم استيراد العنوان بنجاح: ${data.city}، ${data.addressDetail}`);
        setRecipientGoogleUrl('');
      } else {
        setRecipientMapError(data.error || 'فشل استيراد تفاصيل الموقع من رابط قوقل ماب، يرجى التحقق من الرابط أو إدخاله يدوياً.');
      }
    } catch (err) {
      console.error(err);
      setRecipientMapError('تعذر الاتصال بمركز معالجة الروابط. يرجى إدخال البيانات يدوياً.');
    } finally {
      setIsResolvingRecipientGoogleUrl(false);
    }
  };

  // Geocode selection from results list callback
  const handleSelectSenderPlace = async (place: any) => {
    setSenderMapError('');
    setSenderMapSuccess('');
    try {
      const res = await fetch(`/api/maps/reverse?lat=${place.lat}&lng=${place.lng}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setSenderCity(data.city);
        setSenderAddressDetail(data.addressDetail);
        setSenderShortAddress('');
        setSenderMapSuccess(`✓ تم تحديد الموقع: ${data.city}، ${data.addressDetail}`);
        setSenderMapResults([]);
        setSenderMapQuery('');
      } else {
        setSenderMapError('تعذر تعبئة تفاصيل العنوان لهذا الموقع بالكامل.');
      }
    } catch (e) {
      console.error(e);
      setSenderMapError('فشل الاتصال بخدمات التحليل الجغرافي.');
    }
  };

  const handleSelectRecipientPlace = async (place: any) => {
    setRecipientMapError('');
    setRecipientMapSuccess('');
    try {
      const res = await fetch(`/api/maps/reverse?lat=${place.lat}&lng=${place.lng}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setRecipientCity(data.city);
        setRecipientAddressDetail(data.addressDetail);
        setRecipientShortAddress('');
        setRecipientMapSuccess(`✓ تم تحديد الموقع: ${data.city}، ${data.addressDetail}`);
        setRecipientMapResults([]);
        setRecipientMapQuery('');
      } else {
        setRecipientMapError('تعذر تعبئة تفاصيل العنوان لهذا الموقع بالكامل.');
      }
    } catch (e) {
      console.error(e);
      setRecipientMapError('فشل الاتصال بخدمات التحليل الجغرافي.');
    }
  };

  // Get current GPS coordinates
  const locateSenderCurrentGPS = () => {
    if (!navigator.geolocation) {
      setSenderMapError('متصفحك لا يدعم خاصية تحديد الموقع الجغرافي.');
      return;
    }
    setIsLocatingSender(true);
    setSenderMapError('');
    setSenderMapSuccess('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`/api/maps/reverse?lat=${latitude}&lng=${longitude}`);
          const data = await res.json();
          if (res.ok && data.success) {
            setSenderCity(data.city);
            setSenderAddressDetail(data.addressDetail);
            setSenderShortAddress('');
            setSenderMapSuccess(`✓ تم تحديد موقعك الحالي بنجاح: ${data.city}، ${data.addressDetail}`);
          } else {
            setSenderMapError('تعذر ترجمة إحداثيات موقعك الحالي لعنوان مقروء.');
          }
        } catch (e) {
          console.error(e);
          setSenderMapError('تعذر الاتصال بخوارزميات جلب العناوين الجغرافية.');
        } finally {
          setIsLocatingSender(false);
        }
      },
      (err) => {
        console.error(err);
        setIsLocatingSender(false);
        setSenderMapError('فشل تحديد الموقع الجغرافي. تأكد من إعطاء الصلاحيات لمتصفحك لاستشعار موقعك الحالي.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const locateRecipientCurrentGPS = () => {
    if (!navigator.geolocation) {
      setRecipientMapError('متصفحك لا يدعم خاصية تحديد الموقع الجغرافي.');
      return;
    }
    setIsLocatingRecipient(true);
    setRecipientMapError('');
    setRecipientMapSuccess('');
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const res = await fetch(`/api/maps/reverse?lat=${latitude}&lng=${longitude}`);
          const data = await res.json();
          if (res.ok && data.success) {
            setRecipientCity(data.city);
            setRecipientAddressDetail(data.addressDetail);
            setRecipientShortAddress('');
            setRecipientMapSuccess(`✓ تم تحديد الموقع المختار بنجاح: ${data.city}، ${data.addressDetail}`);
          } else {
            setRecipientMapError('تعذر ترجمة إحداثيات الموقع المختار لعنوان مقروء.');
          }
        } catch (e) {
          console.error(e);
          setRecipientMapError('تعذر الاتصال بخوارزميات جلب العناوين الجغرافية.');
        } finally {
          setIsLocatingRecipient(false);
        }
      },
      (err) => {
        console.error(err);
        setIsLocatingRecipient(false);
        setRecipientMapError('فشل تحديد الموقع الجغرافي. تأكد من إعطاء الصلاحيات لمتصفحك ليستشعر موقعك المختار.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const getLatestCoupons = (): DiscountCoupon[] => {
    if (globalCouponsList && globalCouponsList.length > 0) {
      return globalCouponsList;
    }
    const saved = localStorage.getItem('shipgate_discount_coupons');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    // Pre-seeded coupons
    const initialSeed: DiscountCoupon[] = [
      { code: 'SHIPGATE10', type: 'percentage', value: 10, isActive: true, usageCount: 0, minOrderValue: 40 },
      { code: 'WELCOMESAR', type: 'fixed', value: 30, isActive: true, usageCount: 0, minOrderValue: 80 }
    ];
    localStorage.setItem('shipgate_discount_coupons', JSON.stringify(initialSeed));
    return initialSeed;
  };

  const handleApplyCoupon = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setCouponError('');
    setCouponSuccess('');
    
    const inputCleaned = couponCodeInput.trim().toUpperCase();
    if (!inputCleaned) {
      setCouponError('يرجى إدخال كود الخصم أولاً.');
      return;
    }

    const currentCoupons = getLatestCoupons();
    const coupon = currentCoupons.find(c => c.code.toUpperCase() === inputCleaned);

    if (!coupon) {
      setCouponError('عذراً، كود الخصم هذا غير معتمد أو غير موجود!');
      setAppliedCoupon(null);
      return;
    }

    if (!coupon.isActive) {
      setCouponError('عذراً، كود الخصم هذا معطل ومغلق حالياً!');
      setAppliedCoupon(null);
      return;
    }

    // Check expiry
    if (coupon.expiryDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const exp = new Date(coupon.expiryDate);
      if (exp < today) {
        setCouponError('عذراً، انتهت صلاحية استخدام كود الخصم هذا!');
        setAppliedCoupon(null);
        return;
      }
    }

    // Check usage limits
    if (coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit) {
      setCouponError('عذراً، وصل هذا الكود إلى الحد الأقصى للاستخدامات المتاحة!');
      setAppliedCoupon(null);
      return;
    }

    // Check minimum order value
    if (coupon.minOrderValue !== undefined && price < coupon.minOrderValue) {
      setCouponError(`هذا الكود غير صالح لطلبات الشحن التي تقل قيمتها عن ${coupon.minOrderValue} ريال.`);
      setAppliedCoupon(null);
      return;
    }

    // Success
    setAppliedCoupon(coupon);
    const amount = coupon.type === 'percentage' 
      ? Math.round(price * (coupon.value / 100)) 
      : Math.min(coupon.value, price);
    setCouponSuccess(`تم تفعيل كود الخصم (${coupon.code}) بنجاح! تم خصم ${amount} ريال.`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    setCouponCodeInput('');
    setCouponError('');
    setCouponSuccess('');
  };

  const discountAmount = appliedCoupon
    ? appliedCoupon.type === 'percentage'
      ? Math.round(price * (appliedCoupon.value / 100))
      : Math.min(appliedCoupon.value, price)
    : 0;

  const finalPrice = Math.max(0, price - discountAmount);

  // FUTURE CARD PAYMENT SYSTEMS
  const [paymentMethod, setPaymentMethod] = useState<'bank' | 'card' | 'wallet'>('bank');
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const getAddressStorageKey = (email?: string | null) => {
    if (!email) return 'shipgate_saved_addresses_guest';
    return `shipgate_saved_addresses_${email.toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
  };

  // Address book states
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);

  useEffect(() => {
    if (isOpen) {
      const emailKey = (user?.email || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
      const syncedList = globalSavedAddresses[emailKey];
      if (syncedList && Array.isArray(syncedList)) {
        setSavedAddresses(syncedList);
      } else {
        // Fallback to local storage
        const storageKey = getAddressStorageKey(user?.email);
        const saved = localStorage.getItem(storageKey);
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            setSavedAddresses(parsed);
            // Sync it to global right away so it is backed up physically!
            setGlobalSavedAddresses(prev => ({ ...prev, [emailKey]: parsed }));
          } catch (e) {
            setSavedAddresses([]);
          }
        } else {
          setSavedAddresses([]);
        }
      }
    }
  }, [isOpen, user?.email, globalSavedAddresses]);

  const [receiptImage, setReceiptImage] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    // Reset fields on open/close
    if (isOpen) {
      setError('');
      setSuccess('');
      setReceiptImage('');
      setIsUploading(false);
      setShipmentContent('');
      setItemsCost('');
      setCouponCodeInput('');
      setAppliedCoupon(null);
      setCouponError('');
      setCouponSuccess('');
      setRecipientShortAddress('');
      setShortAddressSuccess('');
      setShortAddressError('');
      setSenderShortAddress('');
      setSenderShortAddressSuccess('');
      setSenderShortAddressError('');
      if (isBankTransferEnabled === false && isWalletPaymentEnabled !== false && user) {
        setPaymentMethod('wallet');
      } else {
        setPaymentMethod('bank');
      }

      // Check default sender or receiver from savedAddresses!
      const storageKey = getAddressStorageKey(user?.email);
      let list: SavedAddress[] = [];
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        try {
          list = JSON.parse(saved);
        } catch (e) {}
      }

      // Find default sender
      const defaultSender = list.find(a => a.isDefaultSender);
      if (defaultSender) {
        setSenderName(defaultSender.name);
        setSenderPhone(defaultSender.phone);
        setSenderAddress(defaultSender.address);
        const delimiter = defaultSender.address.includes('،') ? '،' : defaultSender.address.includes(',') ? ',' : ' ';
        const parts = defaultSender.address.split(delimiter);
        if (parts.length > 1) {
          setSenderCity(parts[0].trim());
          setSenderAddressDetail(parts.slice(1).join(delimiter).trim());
        } else {
          setSenderCity('');
          setSenderAddressDetail(defaultSender.address);
        }
        if (defaultSender.shortAddress) {
          setSenderShortAddress(defaultSender.shortAddress);
        } else {
          setSenderShortAddress('');
        }
      } else {
        setSenderName('');
        setSenderPhone('');
        setSenderAddress('');
        setSenderCity('');
        setSenderAddressDetail('');
        setSenderShortAddress('');
      }

      // Find default receiver
      const defaultReceiver = list.find(a => a.isDefaultReceiver);
      if (defaultReceiver) {
        setRecipientName(defaultReceiver.name);
        setRecipientPhone(defaultReceiver.phone);
        setRecipientAddress(defaultReceiver.address);
        const delimiter = defaultReceiver.address.includes('،') ? '،' : defaultReceiver.address.includes(',') ? ',' : ' ';
        const parts = defaultReceiver.address.split(delimiter);
        if (parts.length > 1) {
          setRecipientCity(parts[0].trim());
          setRecipientAddressDetail(parts.slice(1).join(delimiter).trim());
        } else {
          setRecipientCity('');
          setRecipientAddressDetail(defaultReceiver.address);
        }
        if (defaultReceiver.shortAddress) {
          setRecipientShortAddress(defaultReceiver.shortAddress);
        } else {
          setRecipientShortAddress('');
        }
      } else {
        setRecipientName('');
        setRecipientPhone('');
        setRecipientAddress('');
        setRecipientCity('');
        setRecipientAddressDetail('');
        setRecipientShortAddress('');
      }

      // Preserve domestic or specific lookup cities configured on calculations stage
      if (estimate) {
        setSenderCountry(estimate.fromCountry || 'SA');
        setRecipientCountry(estimate.toCountry || 'SA');
        const estAny = estimate as any;
        if (estAny.senderCity) {
          setSenderCity(estAny.senderCity);
          if (estAny.senderAddressDetail) {
            setSenderAddressDetail(estAny.senderAddressDetail);
            setSenderAddress(`${estAny.senderCity}، ${estAny.senderAddressDetail}`);
          } else {
            setSenderAddress(estAny.senderCity);
          }
        }
        if (estAny.recipientCity) {
          setRecipientCity(estAny.recipientCity);
          if (estAny.recipientAddressDetail) {
            setRecipientAddressDetail(estAny.recipientAddressDetail);
            setRecipientAddress(`${estAny.recipientCity}، ${estAny.recipientAddressDetail}`);
          } else {
            setRecipientAddress(estAny.recipientCity);
          }
        }
      }
    }
  }, [isOpen, isBankTransferEnabled, user?.email, estimate]);

  // Disable automatic address lookup on user request, allowing the customer to enter everything manually.
  useEffect(() => {
    // Auto-fetch disabled by user choice. Customer writes short address and city manually.
    setShortAddressSuccess('');
    setShortAddressError('');
  }, [recipientShortAddress]);

  useEffect(() => {
    // Auto-fetch disabled by user choice. Customer writes short address and city manually.
    setSenderShortAddressSuccess('');
    setSenderShortAddressError('');
  }, [senderShortAddress]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const bankDetails = {
    bankName: bankName || 'البنك العربي (Arab National Bank)',
    accountName: bankAccountName || 'مؤسسة بوابة شِب قيت للشحن اللوجستي (ShipGate)',
    accountNumber: bankAccountNumber || '991106337230832',
    iban: bankIban || 'SA9430100991106337230832',
  };

  const handleCopyIBAN = () => {
    navigator.clipboard.writeText(bankDetails.iban);
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  const selectSavedAddress = (addr: SavedAddress) => {
    setRecipientName(addr.name);
    setRecipientPhone(addr.phone);
    setRecipientAddress(addr.address);
    // Extract city (first part of the address string, split by standard Arabic or English comma)
    const delimiter = addr.address.includes('،') ? '،' : addr.address.includes(',') ? ',' : ' ';
    const parts = addr.address.split(delimiter);
    if (parts.length > 1) {
      setRecipientCity(parts[0].trim());
      setRecipientAddressDetail(parts.slice(1).join(delimiter).trim());
    } else {
      setRecipientCity('');
      setRecipientAddressDetail(addr.address);
    }
    if (addr.shortAddress) {
      setRecipientShortAddress(addr.shortAddress);
    }
  };

  const selectSenderSavedAddress = (addr: SavedAddress) => {
    setSenderName(addr.name);
    setSenderPhone(addr.phone);
    setSenderAddress(addr.address);
    const delimiter = addr.address.includes('،') ? '،' : addr.address.includes(',') ? ',' : ' ';
    const parts = addr.address.split(delimiter);
    if (parts.length > 1) {
      setSenderCity(parts[0].trim());
      setSenderAddressDetail(parts.slice(1).join(delimiter).trim());
    } else {
      setSenderCity('');
      setSenderAddressDetail(addr.address);
    }
    if (addr.shortAddress) {
      setSenderShortAddress(addr.shortAddress);
    } else {
      setSenderShortAddress('');
    }
  };

  const deleteSavedAddress = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAddresses.filter(item => item.id !== id);
    setSavedAddresses(updated);
    const storageKey = getAddressStorageKey(user?.email);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    const emailKey = (user?.email || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
    setGlobalSavedAddresses(prev => ({ ...prev, [emailKey]: updated }));
  };

  const toggleDefaultSender = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAddresses.map(addr => {
      if (addr.id === id) {
        return { ...addr, isDefaultSender: !addr.isDefaultSender };
      }
      return { ...addr, isDefaultSender: false };
    });
    setSavedAddresses(updated);
    const storageKey = getAddressStorageKey(user?.email);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    const emailKey = (user?.email || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
    setGlobalSavedAddresses(prev => ({ ...prev, [emailKey]: updated }));
  };

  const toggleDefaultReceiver = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const updated = savedAddresses.map(addr => {
      if (addr.id === id) {
        return { ...addr, isDefaultReceiver: !addr.isDefaultReceiver };
      }
      return { ...addr, isDefaultReceiver: false };
    });
    setSavedAddresses(updated);
    const storageKey = getAddressStorageKey(user?.email);
    localStorage.setItem(storageKey, JSON.stringify(updated));
    const emailKey = (user?.email || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
    setGlobalSavedAddresses(prev => ({ ...prev, [emailKey]: updated }));
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const compressImage = (file: File, maxWidth = 1000, maxHeight = 1000, quality = 0.75): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(event.target?.result as string);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', quality);
          resolve(dataUrl);
        };
        img.onerror = () => {
          resolve(event.target?.result as string);
        };
      };
      reader.onerror = (err) => {
        reject(err);
      };
    });
  };

  const processImageFile = async (file: File) => {
    setError('');
    setIsUploading(true);
    try {
      if (file.type.startsWith('image/')) {
        const compressedBase64 = await compressImage(file);
        setReceiptImage(compressedBase64);
        setError('');
      } else {
        if (file.size > 8 * 1024 * 1024) {
          setError('حجم مستند الـ PDF يتجاوز 8 ميجابايت. يرجى توفير ملف أصغر.');
          setIsUploading(false);
          return;
        }
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            setReceiptImage(e.target.result as string);
            setError('');
          }
        };
        reader.readAsDataURL(file);
      }
    } catch (err) {
      console.error('Error compressing image:', err);
      setError('حدث خطأ أثناء معالجة الصورة. يرجى المحاولة مجدداً.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processImageFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!senderName.trim()) {
      setError('الرجاء إدخال اسم المرسل بالكامل.');
      return;
    }
    if (!senderPhone.trim()) {
      setError('الرجاء إدخال رقم جوال المرسل للتنسيق.');
      return;
    }
    if (!senderCity.trim()) {
      setError('الرجاء إدخال اسم مدينة المرسل.');
      return;
    }
    if (!senderAddressDetail.trim()) {
      setError('الرجاء إدخال العنوان التفصيلي للمرسل.');
      return;
    }

    if (!recipientName.trim()) {
      setError('الرجاء إدخال اسم المستلم بالكامل.');
      return;
    }
    if (!recipientPhone.trim()) {
      setError('الرجاء إدخال رقم جوال المستلم للتنسيق والمتابعة.');
      return;
    }
    if (!recipientCity.trim()) {
      setError('الرجاء إدخال اسم مدينة المستلم.');
      return;
    }
    if (!recipientAddressDetail.trim()) {
      setError('الرجاء إدخال العنوان التفصيلي للتوصيل.');
      return;
    }

    const fullSenderAddress = `${senderCity.trim()}، ${senderAddressDetail.trim()}`;
    const fullRecipientAddress = `${recipientCity.trim()}، ${recipientAddressDetail.trim()}`;
    
    // Saudi short address validation if SA is destination/origin
    const isSaudiShipment = recipientCountry === 'SA' || senderCountry === 'SA';

    if (isSaudiShipment) {
      if (senderCountry === 'SA' && !senderShortAddress.trim()) {
        setError('الرجاء إدخال العنوان الوطني المختصر للمرسل لتأكيد الشحن (يتطلب 8 رموز، مثل: KAFD1030).');
        return;
      }
      if (recipientCountry === 'SA' && !recipientShortAddress.trim()) {
        setError('الرجاء إدخال العنوان الوطني المختصر للمستقبل لتأكيد الشحن (يتطلب 8 رموز، مثل: KAFD1030).');
        return;
      }

      if (recipientShortAddress.trim()) {
        const cleanedShort = recipientShortAddress.trim();
        if (cleanedShort.length !== 8) {
          setError('العنوان الوطني المختصر السعودي للمستقبل يتكون من 4 حروف تليها 4 أرقام بدقة (مثال: KAFD1030). يرجى التحقق.');
          return;
        }
      }
      if (senderShortAddress.trim()) {
        const cleanedShort = senderShortAddress.trim();
        if (cleanedShort.length !== 8) {
          setError('العنوان الوطني المختصر السعودي للمرسل يتكون من 4 حروف تليها 4 أرقام بدقة (مثال: KAFD1030). يرجى التحقق.');
          return;
        }
      }
    }

    const isDomestic = senderCountry === 'SA' && recipientCountry === 'SA';

    if (!isDomestic && !pickupDate) {
      setError('الرجاء تحديد تاريخ بيكاب الشحنة.');
      return;
    }

    if (!shipmentContent.trim()) {
      setError('الرجاء كتابة تفاصيل ومحتويات الشحنة.');
      return;
    }
    if (itemsCost === '' || isNaN(Number(itemsCost)) || Number(itemsCost) < 0) {
      setError('الرجاء إدخال القيمة الإجمالية التقريبية للأغراض (بالريال).');
      return;
    }

    let finalReceiptImage = receiptImage;
    let finalBankAccount = `${bankDetails.bankName} - IBAN: ${bankDetails.iban}`;

    if (paymentMethod === 'wallet') {
      if (!user) {
        setError('يجب تسجيل الدخول لاستخدام الدفع عبر رصيد المحفظة.');
        return;
      }
      const userBalance = user.walletBalance || 0;
      if (userBalance < finalPrice) {
        setError(`رصيدك بالمحفظة غير كافٍ. اجمالي المطلوب: ${finalPrice.toFixed(2)} ر.س، الرصيد المتوفر: ${userBalance.toFixed(2)} ر.س.`);
        return;
      }
      finalReceiptImage = 'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?w=450&auto=format&fit=crop&q=60';
      finalBankAccount = `خصم مباشر ومؤكد من رصيد المحفظة الرقمية للعميل (${user.email})`;
    } else {
      if (!receiptImage) {
        setError('يرجى رفع صورة إيصال الدفع البنكي لإتمام حجز الطلب وتأكيده.');
        return;
      }
    }

    // Save of current address if checked
    let updatedAddrs = [...savedAddresses];
    let addressBookChanged = false;

    if (shouldSaveAddress) {
      const alreadySaved = updatedAddrs.some(
        item => item.name === recipientName.trim() || item.address === fullRecipientAddress
      );
      if (!alreadySaved) {
        const newAddr: SavedAddress = {
          id: `addr_rec_${Date.now()}`,
          name: recipientName.trim(),
          phone: recipientPhone.trim(),
          address: fullRecipientAddress,
          shortAddress: recipientShortAddress.trim() || undefined,
          label: recipientName.split(' ')[0] || 'عنوان جديد',
        };
        updatedAddrs.push(newAddr);
        addressBookChanged = true;
      }
    }

    if (shouldSaveSenderAddress) {
      const alreadySaved = updatedAddrs.some(
        item => item.name === senderName.trim() || item.address === fullSenderAddress
      );
      if (!alreadySaved) {
        const newSenderAddr: SavedAddress = {
          id: `addr_send_${Date.now()}`,
          name: senderName.trim(),
          phone: senderPhone.trim(),
          address: fullSenderAddress,
          shortAddress: senderShortAddress.trim() || undefined,
          label: senderName.split(' ')[0] || 'عنوان جديد',
        };
        updatedAddrs.push(newSenderAddr);
        addressBookChanged = true;
      }
    }

    if (addressBookChanged) {
      setSavedAddresses(updatedAddrs);
      const storageKey = getAddressStorageKey(user?.email);
      localStorage.setItem(storageKey, JSON.stringify(updatedAddrs));
      const emailKey = (user?.email || 'guest').toLowerCase().replace(/[^a-z0-9]/g, '_');
      setGlobalSavedAddresses(prev => ({ ...prev, [emailKey]: updatedAddrs }));
    }

    // Save coupon usage count if one was applied
    if (appliedCoupon) {
      const updatedCoupons = globalCouponsList.map(c => {
        if (c.code.toUpperCase() === appliedCoupon.code.toUpperCase()) {
          return { ...c, usageCount: c.usageCount + 1 };
        }
        return c;
      });
      setGlobalCouponsList(updatedCoupons);
      localStorage.setItem('shipgate_discount_coupons', JSON.stringify(updatedCoupons));
    }

    setSuccess(paymentMethod === 'wallet' ? 'تم الخصم بنجاح وسداد رسوم بوليصتك فورياً من رصيد المحفظة! جاري تسجيل الشحنة...' : 'جاري حجز شحنتك وإرسال الإيصال للإدارة...');
    
    setTimeout(() => {
      onSubmit({
        recipientName: recipientName.trim(),
        recipientPhone: recipientPhone.trim(),
        recipientAddress: fullRecipientAddress,
        recipientShortAddress: recipientShortAddress.trim() || undefined,
        senderName: senderName.trim(),
        senderPhone: senderPhone.trim(),
        senderAddress: fullSenderAddress,
        senderShortAddress: senderShortAddress.trim() || undefined,
        pickupDate,
        pickupTime,
        receiptImage: finalReceiptImage,
        bankAccount: finalBankAccount,
        shipmentContent: shipmentContent.trim(),
        itemsCost: Number(itemsCost),
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
        discountAmount: appliedCoupon ? discountAmount : 0,
        paymentMethod: paymentMethod,
        senderCountry: senderCountry,
        recipientCountry: recipientCountry,
      });
      setSuccess('');
    }, 1500);
  };

  const matchedCarrier = carriers.find((c) => c.id === carrier) || (() => {
    if (carrier && (carrier.startsWith('oto-') || carrier.includes('oto') || carrier.startsWith('carrier_'))) {
      const cleanName = carrier.replace('oto-', '').replace('carrier_', '').toUpperCase();
      return {
        id: carrier,
        name: user?.isAdmin ? `${cleanName} (عبر OTO ⚡)` : `${cleanName} (شحن مباشر)`,
        subtitle: 'أسعار ربط مباشر فورية',
        color: '#163A6E',
        logoChar: cleanName[0] || 'O',
        apiActive: true,
        oversizeThreshold: 300,
        oversizeSurcharge: 0,
        hazardSurcharges: {},
        isActive: true,
        defaultPricePerKg: 30,
        stats: {}
      } as any;
    }
    return undefined;
  })();

  const getCarrierNameAr = () => {
    return matchedCarrier ? matchedCarrier.name : carrier;
  };

  const getCarrierColorClass = () => {
    if (matchedCarrier?.color && !matchedCarrier.color.startsWith('#')) {
      return matchedCarrier.color;
    }
    const defaultColors: Record<string, string> = {
      aramex: 'bg-red-600',
      fedex: 'bg-indigo-700',
      dhl: 'bg-amber-500',
      fastlo: 'bg-orange-600',
    };
    return defaultColors[carrier] || 'bg-blue-600';
  };

  const getCarrierColorStyle = () => {
    if (matchedCarrier?.color && matchedCarrier.color.startsWith('#')) {
      return { backgroundColor: matchedCarrier.color };
    }
    return {};
  };

  // Dynamic conditions check
  const isSaudiShipment = recipientCountry === 'SA' || senderCountry === 'SA';
  const isDomestic = senderCountry === 'SA' && recipientCountry === 'SA';
  // Check if multiple cartons are part of this shipment estimate
  const cartonCount = estimate.packages?.length || 1;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
        />

        {/* Modal Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 350 }}
          className="relative w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl border border-slate-100 my-8 flex flex-col max-h-[90vh]"
          dir="rtl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-150 p-5 bg-slate-50/50">
            <div className="flex items-center gap-3">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl font-black shadow-sm overflow-hidden shrink-0 ${
                  matchedCarrier?.logoUrl ? 'bg-white border border-slate-200' : `text-white ${getCarrierColorClass()}`
                }`}
                style={!matchedCarrier?.logoUrl ? getCarrierColorStyle() : {}}
              >
                {matchedCarrier?.logoUrl ? (
                  <img src={matchedCarrier.logoUrl} alt={getCarrierNameAr()} className="h-full w-full object-contain p-1" referrerPolicy="no-referrer" />
                ) : (
                  matchedCarrier?.logoChar || carrier.substring(0, 1).toUpperCase()
                )}
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800">إتمام حجز شحنتك عبر {getCarrierNameAr()}</h3>
                <p className="text-[10px] text-slate-440 font-bold mt-0.5">
                  تفاصيل الشحنة: {estimate.ratedWeight} كجم محتسبة • {cartonCount} كرتون
                </p>
              </div>
            </div>
            
            <button
              id="close-checkout"
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form Content */}
          <form onSubmit={handleSubmitOrder} className="flex-1 overflow-y-auto p-6 space-y-6">
            {error && (
              <div className="rounded-xl bg-red-50 p-4 text-xs font-bold text-red-600 border border-red-100/60 leading-relaxed text-right">
                ⚠️ {error}
              </div>
            )}
            
            {success && (
              <div className="rounded-xl bg-emerald-50 p-4 text-xs font-bold text-emerald-800 border border-emerald-100/60 flex items-center gap-2 text-right">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {/* Price Preview Frame */}
            <div className={`rounded-2xl text-white p-4 flex justify-between items-center shadow-lg transition-all duration-300 ${appliedCoupon ? 'bg-[#0f4425] shadow-emerald-950/10 border border-emerald-500/20' : 'bg-[#163A6E] shadow-blue-900/10'}`}>
              <div className="space-y-1 text-right">
                <span className="text-[10px] uppercase font-bold text-blue-200 tracking-wider block">
                  {appliedCoupon ? 'القيمة بعد تطبيق الخصم 🎉' : 'القيمة الإجمالية المستحقة'}
                </span>
                <span className="text-xs text-blue-102 block font-medium">
                  {appliedCoupon 
                    ? `وفرت ${discountAmount} ريال عبر قسيمة (${appliedCoupon.code})!`
                    : `محتسبة لـ ${cartonCount} كرتون بوزن كلي (${estimate.ratedWeight} كجم معتمد)`}
                </span>
              </div>
              <div className="text-left font-sans flex flex-col items-end">
                {appliedCoupon && (
                  <span className="text-xs font-bold line-through text-slate-300 opacity-80 leading-none mb-1">
                    {price} ريال
                  </span>
                )}
                <div className="leading-none flex items-baseline">
                  <span className="text-3xl font-black font-mono tracking-tight text-white">{finalPrice}</span>
                  <span className="text-xs font-bold text-blue-102 mr-1">ريال</span>
                </div>
              </div>
            </div>

            {(() => {
              const hazardFrom = matchedCarrier?.hazardSurcharges?.[estimate.fromCountry] || 0;
              const hazardTo = matchedCarrier?.hazardSurcharges?.[estimate.toCountry] || 0;
              const hazardTotal = hazardFrom + hazardTo;
              if (hazardTotal > 0) {
                return (
                  <div className="rounded-xl bg-amber-50 border border-amber-200/50 p-3 flex items-center justify-between text-xs font-bold text-amber-800">
                    <span className="flex items-center gap-1.5">
                      <span className="text-sm">⚠️</span>
                      <span>رسوم الشحن المطبقة (رسوم بدل خطر):</span>
                    </span>
                    <span className="font-mono text-amber-900 font-extrabold flex items-center shrink-0">+{hazardTotal} ر.س</span>
                  </div>
                );
              }
              return null;
            })()}

            {/* CUSTOM COUPON SECTION */}
            <div className="rounded-xl border border-slate-100 bg-slate-50/50 p-3.5 space-y-3 text-right">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-slate-750">هل لديك كود خصم؟ 🎟️</label>
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-[10px] font-bold text-rose-600 hover:text-rose-800 transition cursor-pointer"
                  >
                    إلغاء الخصم ✖
                  </button>
                )}
              </div>
              
              {!appliedCoupon ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCodeInput}
                    onChange={(e) => {
                      setCouponCodeInput(e.target.value);
                      setCouponError('');
                    }}
                    placeholder="أدخل كود الخصم (مثال: SHIPGATE10)"
                    className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-bold font-mono tracking-wide placeholder-slate-400 focus:border-blue-500 focus:outline-none text-left placeholder:text-right"
                    dir="ltr"
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon()}
                    className="rounded-lg bg-[#163A6E] hover:bg-blue-800 text-white font-extrabold px-4.5 text-xs transition duration-205 cursor-pointer shrink-0"
                  >
                    تطبيق
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 border border-emerald-100 p-2 text-xs font-bold text-emerald-800">
                  <span>تم تطبيق كود الخصم: <code className="bg-white border rounded px-1.5 py-0.5 text-emerald-700 font-mono text-[11px] font-black">{appliedCoupon.code}</code> ({appliedCoupon.type === 'percentage' ? `${appliedCoupon.value}%` : `${appliedCoupon.value} ريال`})</span>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 rounded px-1.5 py-0.5 shrink-0">وفرت {discountAmount} ر.س</span>
                </div>
              )}

              {couponError && (
                <p className="text-[10px] font-bold text-rose-600">⚠️ {couponError}</p>
              )}
            </div>

            {/* PAYMENT METHOD SELECTOR */}
            <div className="space-y-3 text-right">
              <label className="block text-xs font-black text-slate-750">اختر طريقة الدفع المناسبة:</label>
              {isBankTransferEnabled === false && isWalletPaymentEnabled === false ? (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 text-xs font-bold text-amber-900 leading-relaxed">
                  ⚠️ عذراً، تم إيقاف استقبال المدفوعات مؤقتاً عبر البوابات الإلكترونية لإجراء تحديثات الصيانة. يرجى مراجعة إدارة المنصة لإتمام الحجز يدوياً.
                </div>
              ) : (
                <div className={`grid grid-cols-1 ${
                  isBankTransferEnabled !== false && isWalletPaymentEnabled !== false ? 'md:grid-cols-2' : ''
                } gap-3 font-sans`}>
                  {/* Method 1: Bank Transfer (Active) */}
                  {isBankTransferEnabled !== false && (
                    <button
                      id="pay-method-bank-btn"
                      type="button"
                      onClick={() => setPaymentMethod('bank')}
                      className={`rounded-xl p-3 border-2 text-right transition-all flex flex-col justify-between h-20 outline-none cursor-pointer ${
                        paymentMethod === 'bank'
                          ? 'border-[#163A6E] bg-blue-50/20 text-slate-800 animate-pulse'
                          : 'border-slate-150 hover:border-slate-200 text-slate-500'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-black">🏢 تحويل بنكي فوري</span>
                        <span className="h-4 w-4 rounded-full border-2 flex items-center justify-center border-[#163A6E]">
                          {paymentMethod === 'bank' && <span className="h-2 w-2 rounded-full bg-[#163A6E]" />}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-450 leading-tight">الراجحي / الأهلي (التحويل نشط حالياً مع التحقق الفوري)</span>
                    </button>
                  )}

                  {/* Method 3: Digital Wallet Credit Balance (New) */}
                  {isWalletPaymentEnabled !== false && (
                    <button
                      id="pay-method-wallet-btn"
                      type="button"
                      onClick={() => {
                        if (!user) {
                          alert('الرجاء تسجيل الدخول أو إنشاء حساب لاستخدام رصيد محفظتك الرقمية!');
                          return;
                        }
                        setPaymentMethod('wallet');
                      }}
                      className={`rounded-xl p-3 border-2 text-right transition-all flex flex-col justify-between h-20 outline-none cursor-pointer ${
                        paymentMethod === 'wallet'
                          ? 'border-emerald-600 bg-emerald-50/20 text-slate-850 ring-1 ring-emerald-500'
                          : 'border-slate-150 hover:border-emerald-200 text-slate-500 bg-emerald-50/10'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className="text-xs font-black flex items-center gap-1.5 text-slate-800">
                          🪙 الدفع من رصيد المحفظة
                        </span>
                        <span className="h-4 w-4 rounded-full border-2 flex items-center justify-center border-emerald-600">
                          {paymentMethod === 'wallet' && <span className="h-2 w-2 rounded-full bg-emerald-600" />}
                        </span>
                      </div>
                      <span className="text-[10px] text-emerald-700 font-black leading-tight">
                        {user 
                          ? `رصيدك الحالي: ${(user.walletBalance || 0).toFixed(2)} ر.س` 
                          : 'سجل دخولك لاستخدام رصيدك المسبق الدفع'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Address Book Quick Picker */}
            {savedAddresses.length > 0 && (
              <div className="rounded-xl bg-slate-50 border p-3.5 space-y-2 text-right">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                  <BookMarked className="h-4 w-4 text-blue-600 shrink-0" />
                  <span>دفتر عناوينك المحفوظة (خاص بك):</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {savedAddresses.map((addr) => {
                    const isDefSend = !!addr.isDefaultSender;
                    const isDefRec = !!addr.isDefaultReceiver;
                    return (
                      <div
                        key={addr.id}
                        className={`flex flex-col justify-between gap-3 bg-white border rounded-xl p-3 text-[10px] font-sans font-bold text-slate-700 transition ${
                          isDefSend || isDefRec ? 'border-blue-300 bg-blue-50/10 shadow-sm' : 'border-slate-150 hover:border-slate-200'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0 pr-1 text-right">
                            <div className="text-[11px] font-black text-slate-800 flex items-center gap-1.5 flex-wrap">
                              <span>👤 {addr.label || addr.name}</span>
                              {isDefSend && (
                                <span className="text-[8px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full font-sans">
                                  المرسل الافتراضي ⭐
                                </span>
                              )}
                              {isDefRec && (
                                <span className="text-[8px] bg-emerald-100 text-emerald-700 px-1.5 py-0.5 rounded-full font-sans">
                                  المستقبل الافتراضي ⭐
                                </span>
                              )}
                            </div>
                            <div className="text-[9px] text-slate-450 mt-1 truncate leading-tight font-medium" title={addr.address}>
                              {addr.address}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => deleteSavedAddress(addr.id, e)}
                            className="text-slate-300 hover:text-rose-600 transition p-0.5"
                            title="حذف من محفوظاتي"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        {/* Control Buttons & Toggles */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-slate-100 pt-2 mt-1">
                          {/* Fill Actions */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => selectSenderSavedAddress(addr)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-black px-1.5 py-0.5 rounded transition"
                              title="تعبئة كبيانات المرسل"
                            >
                              تعبئة كمرسل
                            </button>
                            <button
                              type="button"
                              onClick={() => selectSavedAddress(addr)}
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-black px-1.5 py-0.5 rounded transition"
                              title="تعبئة كبيانات المستلم"
                            >
                              تعبئة كمستلم
                            </button>
                          </div>

                          {/* Set Defaults Toggles */}
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={(e) => toggleDefaultSender(addr.id, e)}
                              className={`text-[9px] font-black px-1.5 py-0.5 rounded transition ${
                                isDefSend 
                                  ? 'bg-indigo-600 text-white' 
                                  : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700'
                              }`}
                              title="تعيين/إلغاء كمرسل افتراضي للطلبات القادمة"
                            >
                              {isDefSend ? '★ مرسل افتراضي' : 'جعل مرسل افتراضي'}
                            </button>
                            <button
                              type="button"
                              onClick={(e) => toggleDefaultReceiver(addr.id, e)}
                              className={`text-[9px] font-black px-1.5 py-0.5 rounded transition ${
                                isDefRec 
                                  ? 'bg-emerald-600 text-white' 
                                  : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                              }`}
                              title="تعيين/إلغاء كمستقبل افتراضي للطلبات القادمة"
                            >
                              {isDefRec ? '★ مستقبل افتراضي' : 'جعل مستقبل افتراضي'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Sender Details Section */}
            <div className="space-y-4 text-right border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-indigo-800 border-r-4 border-indigo-600 pr-2 leading-none">معلومات المرسل (صاحب الشحنة) ومكان الاستلام وموعد البيكاب</h4>
              
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">اسم المرسل بالكامل</label>
                  <div className="relative">
                    <input
                      id="order-sender-name"
                      type="text"
                      required
                      placeholder="أدخل اسم المرسل بالكامل"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">رقم جوال المرسل (مع رمز الدولة)</label>
                  <div className="relative">
                    <input
                      id="order-sender-phone"
                      type="tel"
                      required
                      placeholder="أدخل رقم جوال المرسل مع رمز الدولة"
                      value={senderPhone}
                      onChange={(e) => setSenderPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium font-sans text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">بلد الإرسال (المنشأ) <span className="text-red-500 font-bold">*</span></label>
                  <div className="relative">
                    <select
                      id="order-sender-country"
                      value={senderCountry}
                      onChange={(e) => setSenderCountry(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-bold text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={`sender-country-${c.code}`} value={c.code}>
                          {c.flag} {c.nameAr} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* National Address Indicator Conditional Frame for SENDER */}
              {estimate.fromCountry === 'SA' && (
                <div className="rounded-2xl border border-sky-105 bg-sky-50/20 p-4 space-y-3.5 text-rightColor animate-none">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-sky-700 text-xs font-black shrink-0 font-sans">
                      🇸🇦
                    </div>
                    <div>
                      <h5 className="text-[11px] font-bold text-sky-900 leading-none">تعبئة العنوان للمرسل عبر خرائط قوقل 🗺️</h5>
                      <p className="text-[9.5px] text-slate-500 leading-normal mt-1">
                        يمكنك تحديد موقعك لملء المدينة والشارع والرمز البريدي كلياً وبشكل تلقائي.
                      </p>
                    </div>
                  </div>

                  {/* Google Maps Actions Panel */}
                  <div className="bg-white rounded-xl border border-sky-100 p-2.5 space-y-2.5">
                    <div className="grid grid-cols-3 gap-1.5 font-sans">
                      <button
                        type="button"
                        onClick={() => setActiveSenderGeoTab(activeSenderGeoTab === 'search' ? '' : 'search')}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeSenderGeoTab === 'search'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>ابحث بالحي والمنطقة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSenderGeoTab(activeSenderGeoTab === 'link' ? '' : 'link')}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeSenderGeoTab === 'link'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <Copy className="h-3 w-3 shrink-0" />
                        <span>رابط خرائط قوقل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveSenderGeoTab('gps');
                          locateSenderCurrentGPS();
                        }}
                        disabled={isLocatingSender}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeSenderGeoTab === 'gps'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{isLocatingSender ? 'جاري تحديدك...' : 'حدد موقعي الحالي'}</span>
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {activeSenderGeoTab === 'search' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-2 border-t border-slate-100 space-y-2 overflow-hidden"
                        >
                          <label className="block text-[10px] font-black text-slate-500">البحث بالمنطقة أو الحي:</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={senderMapQuery}
                              onChange={(e) => {
                                setSenderMapQuery(e.target.value);
                                searchSenderPlaces(e.target.value);
                              }}
                              placeholder="مثال: حي النرجس الرياض"
                              className="w-full text-right rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500"
                            />
                            {isSearchingSenderMap && (
                              <div className="absolute left-2.5 top-2">
                                <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                              </div>
                            )}
                          </div>
                          {senderMapResults.length > 0 && (
                            <div className="max-h-36 overflow-y-auto border border-slate-100 rounded-lg divide-y divide-slate-100 bg-slate-50/50">
                              {senderMapResults.map((p, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleSelectSenderPlace(p)}
                                  className="w-full text-right p-2 text-[10.5px] font-bold hover:bg-blue-50 transition text-slate-700 block cursor-pointer"
                                >
                                  📍 {p.display_name}
                                </button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {activeSenderGeoTab === 'link' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-2 border-t border-slate-100 space-y-2 overflow-hidden"
                        >
                          <label className="block text-[10px] font-black text-slate-500">الصق هنا رابط مشاركة خرائط قوقل لتحديده تلقائياً:</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={senderGoogleUrl}
                              onChange={(e) => setSenderGoogleUrl(e.target.value)}
                              placeholder="https://maps.app.goo.gl/... أو https://goo.gl/maps/..."
                              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-left focus:bg-white focus:outline-none focus:border-blue-500 placeholder:text-right"
                            />
                            <button
                              type="button"
                              onClick={() => resolveSenderGoogleMapLink(senderGoogleUrl)}
                              disabled={isResolvingSenderGoogleUrl}
                              className="bg-[#163A6E] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-blue-850 transition shrink-0 cursor-pointer"
                            >
                              {isResolvingSenderGoogleUrl ? 'جاري السحب...' : 'استيراد'}
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {activeSenderGeoTab === 'gps' && isLocatingSender && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="pt-2 border-t border-slate-105 flex items-center justify-center gap-1.5 text-amber-700 text-[10px] font-bold"
                        >
                          <span className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                          <span>جاري جلب إحداثيات GPS وتحديد مسكنك...</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {senderMapSuccess && (
                      <div className="text-emerald-850 bg-emerald-50/50 border border-emerald-100 rounded-lg p-2 text-[10.5px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{senderMapSuccess}</span>
                      </div>
                    )}

                    {senderMapError && (
                      <div className="text-rose-850 bg-rose-50/50 border border-rose-100 rounded-lg p-2 text-[10.5px] font-bold flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          <span className="text-red-500">⚠</span>
                          <span>{senderMapError}</span>
                        </div>
                        <button type="button" onClick={() => setSenderMapError('')} className="text-rose-500 hover:text-rose-700 cursor-pointer">✖</button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-sky-850 mb-1 font-sans flex items-center justify-between">
                      <span>العنوان الوطني المختصر للمرسل (Short Address) <span className="text-rose-500 font-bold">*</span></span>
                      <span className="text-[9.5px] font-normal text-slate-400">مثال: YASM2931 أو MALA4510</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={8}
                        placeholder="أدخل رمز العنوان الوطني المختصر للمرسل المكون من 4 أحرف و4 أرقام"
                        value={senderShortAddress}
                        onChange={(e) => setSenderShortAddress(convertArabicDigitsToEnglish(e.target.value).toUpperCase().replace(/[^A-Z0-9]/gi, ''))}
                        className="w-full rounded-xl border border-slate-150 bg-white py-2 pl-4 pr-10 text-xs font-black text-slate-800 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 font-mono tracking-widest text-right"
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-sky-600 font-bold text-[11px]">
                        ADDR
                      </div>
                    </div>

                    {isFetchingSenderShortAddress && (
                      <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-black animate-pulse mt-1.5">
                        <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                        <span>جاري معالجة وربط العنوان السعودي...</span>
                      </div>
                    )}

                    {senderShortAddressSuccess && !isFetchingSenderShortAddress && !senderMapSuccess && (
                      <div className="text-emerald-800 bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-xl text-[10px] font-bold mt-1.5 flex flex-col gap-0.5">
                        <span className="font-extrabold flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          <span>تم العثور وتعبئة العنوان الوطني بنجاح!</span>
                        </span>
                        <p className="text-[9.5px] text-slate-500 font-sans mr-4">{senderShortAddressSuccess}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                    <span>اسم المدينة (المرسل)</span>
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="order-sender-city"
                      type="text"
                      required
                      placeholder="أدخل مدينة المرسل"
                      value={senderCity}
                      onChange={(e) => setSenderCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Building className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                    <span>العنوان التفصيلي للاستلام (مستودع أو موقع المرسل)</span>
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="order-sender-address-detail"
                      type="text"
                      required
                      placeholder="أدخل الحي، الشارع، ورقم البناية للاستلام بالتفصيل"
                      value={senderAddressDetail}
                      onChange={(e) => setSenderAddressDetail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Checkbox to save sender address inside savedAddresses database */}
              <div className="flex justify-end pt-1">
                <label className="relative inline-flex items-center gap-2.5 select-none cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shouldSaveSenderAddress}
                    onChange={(e) => setShouldSaveSenderAddress(e.target.checked)}
                    className="rounded text-blue-600 border-slate-200 focus:ring-blue-100 cursor-pointer h-4 w-4"
                  />
                  <span className="text-[11px] font-bold text-indigo-700 leading-none">حفظ هذا المرسل في دفتر محفوظاتي ليسهل استدعاؤه بضغطة زر مستقبلاً</span>
                </label>
              </div>

              {/* PICKUP DETAILS (وقت بيكاب الشحنة مدمج مع المرسل) */}
              {!isDomestic && (
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 bg-slate-50/50 p-4 rounded-2xl border border-slate-100/80 mt-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                      <span>تاريخ بيكاب الشحنة (استلام من موقع المرسل)</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-bold font-sans text-slate-800 focus:outline-none focus:border-blue-500"
                    />
                    <span className="text-[9px] text-slate-400 block mt-1 leading-none">* نرسل مندوب الاستلام لباب موقع المرسل الموضح أعلاه في هذا التاريخ</span>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-indigo-600" />
                      <span>فترة الاستلام المفضلة من المرسل</span>
                    </label>
                    <select
                      value={pickupTime}
                      onChange={(e) => setPickupTime(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs font-bold text-slate-800 cursor-pointer focus:outline-none focus:border-blue-500 select-none"
                    >
                      <option value="صباحاً (9:00 ص - 12:00 م)">صباحاً (9:00 ص - 12:00 م)</option>
                      <option value="بعد الظهر (12:00 م - 4:00 م)">بعد الظهر (12:00 م - 4:00 م)</option>
                      <option value="مساءً (4:00 م - 8:50 م)">مساءً (4:00 م - 8:50 م)</option>
                    </select>
                    <span className="text-[9px] text-slate-400 block mt-1 leading-none">* ننسق مع المرسل هاتفياً لتحديد وقت دقيق مسبقاً</span>
                  </div>
                </div>
              )}
            </div>

            {/* Recipient Details Section */}
            <div className="space-y-4 text-right border-t border-slate-100 pt-4">
              <h4 className="text-xs font-black text-slate-800 border-r-4 border-blue-600 pr-2 leading-none">معلومات المستلم ومكان التسليم</h4>
              
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">اسم المستلم بالكامل</label>
                  <div className="relative">
                    <input
                      id="order-recipient-name"
                      type="text"
                      required
                      placeholder="أدخل اسم المستلم بالكامل"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <UserIcon className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">رقم جوال المستلم (مع رمز الدولة)</label>
                  <div className="relative">
                    <input
                      id="order-recipient-phone"
                      type="tel"
                      required
                      placeholder="أدخل رقم جوال المستلم مع رمز الدولة"
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium font-sans text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">بلد الاستلام (الوجهة) <span className="text-red-500 font-bold">*</span></label>
                  <div className="relative">
                    <select
                      id="order-recipient-country"
                      value={recipientCountry}
                      onChange={(e) => setRecipientCountry(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-xs font-bold text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100 cursor-pointer"
                    >
                      {COUNTRIES.map((c) => (
                        <option key={`recipient-country-${c.code}`} value={c.code}>
                          {c.flag} {c.nameAr} ({c.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* National Address Indicator Conditional Frame */}
              {isSaudiShipment && (
                <div className="rounded-2xl border border-sky-105 bg-sky-50/20 p-4 space-y-3.5 text-rightColor animate-none">
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-100 text-sky-700 text-xs font-black shrink-0 font-sans">
                      🇸🇦
                    </div>
                    <div>
                      <h5 className="text-[11px] font-bold text-sky-900 leading-none">تعبئة العنوان للمستلم عبر خرائط قوقل 🗺️</h5>
                      <p className="text-[9.5px] text-slate-500 leading-normal mt-1">
                        يمكنك تحديد موقع المستلم لملء المدينة وحي السكن أوتوماتيكياً عبر قوقل ماب.
                      </p>
                    </div>
                  </div>

                  {/* Google Maps Actions Panel */}
                  <div className="bg-white rounded-xl border border-sky-100 p-2.5 space-y-2.5">
                    <div className="grid grid-cols-3 gap-1.5 font-sans">
                      <button
                        type="button"
                        onClick={() => setActiveRecipientGeoTab(activeRecipientGeoTab === 'search' ? '' : 'search')}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeRecipientGeoTab === 'search'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <MapPin className="h-3 w-3 shrink-0" />
                        <span>ابحث بالحي والمنطقة</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveRecipientGeoTab(activeRecipientGeoTab === 'link' ? '' : 'link')}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeRecipientGeoTab === 'link'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <Copy className="h-3 w-3 shrink-0" />
                        <span>رابط خرائط قوقل</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveRecipientGeoTab('gps');
                          locateRecipientCurrentGPS();
                        }}
                        disabled={isLocatingRecipient}
                        className={`py-2 px-1 rounded-lg text-[10px] font-bold border transition flex items-center justify-center gap-1 cursor-pointer ${
                          activeRecipientGeoTab === 'gps'
                            ? 'bg-[#163A6E] text-white border-[#163A6E]'
                            : 'bg-sky-50 text-sky-700 border-sky-100'
                        }`}
                      >
                        <Clock className="h-3 w-3 shrink-0" />
                        <span>{isLocatingRecipient ? 'جاري تحديدك...' : 'موقعي الحالي'}</span>
                      </button>
                    </div>

                    <AnimatePresence mode="wait">
                      {activeRecipientGeoTab === 'search' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-2 border-t border-slate-100 space-y-2 overflow-hidden"
                        >
                          <label className="block text-[10px] font-black text-slate-500">البحث بالمنطقة أو الحي للمستلم:</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={recipientMapQuery}
                              onChange={(e) => {
                                setRecipientMapQuery(e.target.value);
                                searchRecipientPlaces(e.target.value);
                              }}
                              placeholder="مثال: حي الياسمين الرياض"
                              className="w-full text-right rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-blue-500"
                            />
                            {isSearchingRecipientMap && (
                              <div className="absolute left-2.5 top-2">
                                <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                              </div>
                            )}
                          </div>
                          {recipientMapResults.length > 0 && (
                            <div className="max-h-36 overflow-y-auto border border-slate-100 rounded-lg divide-y divide-slate-100 bg-slate-50/50">
                              {recipientMapResults.map((p, idx) => (
                                <button
                                  key={idx}
                                  type="button"
                                  onClick={() => handleSelectRecipientPlace(p)}
                                  className="w-full text-right p-2 text-[10.5px] font-bold hover:bg-blue-50 transition text-slate-700 block cursor-pointer"
                                >
                                  📍 {p.display_name}
                                </button>
                              ))}
                            </div>
                          )}
                        </motion.div>
                      )}

                      {activeRecipientGeoTab === 'link' && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-2 border-t border-slate-100 space-y-2 overflow-hidden"
                        >
                          <label className="block text-[10px] font-black text-slate-500">الصق هنا رابط مشاركة خرائط قوقل للمستلم:</label>
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              value={recipientGoogleUrl}
                              onChange={(e) => setRecipientGoogleUrl(e.target.value)}
                              placeholder="https://maps.app.goo.gl/... أو https://goo.gl/maps/..."
                              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-left focus:bg-white focus:outline-none focus:border-blue-500 placeholder:text-right"
                            />
                            <button
                              type="button"
                              onClick={() => resolveRecipientGoogleMapLink(recipientGoogleUrl)}
                              disabled={isResolvingRecipientGoogleUrl}
                              className="bg-[#163A6E] text-white text-[10px] font-bold px-3 py-1.5 rounded-lg hover:bg-blue-850 transition shrink-0 cursor-pointer"
                            >
                              {isResolvingRecipientGoogleUrl ? 'جاري السحب...' : 'استيراد'}
                            </button>
                          </div>
                        </motion.div>
                      )}

                      {activeRecipientGeoTab === 'gps' && isLocatingRecipient && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="pt-2 border-t border-slate-105 flex items-center justify-center gap-1.5 text-amber-700 text-[10px] font-bold"
                        >
                          <span className="w-3 h-3 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></span>
                          <span>جاري جلب إحداثيات GPS لتحديد الموقع...</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {recipientMapSuccess && (
                      <div className="text-emerald-850 bg-emerald-50/50 border border-emerald-100 rounded-lg p-2 text-[10.5px] font-bold flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{recipientMapSuccess}</span>
                      </div>
                    )}

                    {recipientMapError && (
                      <div className="text-rose-850 bg-rose-50/50 border border-rose-100 rounded-lg p-2 text-[10.5px] font-bold flex items-center justify-between gap-1">
                        <div className="flex items-center gap-1">
                          <span className="text-red-500">⚠</span>
                          <span>{recipientMapError}</span>
                        </div>
                        <button type="button" onClick={() => setRecipientMapError('')} className="text-rose-500 hover:text-rose-700 cursor-pointer">✖</button>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-sky-850 mb-1 font-sans flex items-center justify-between">
                      <span>العنوان الوطني المختصر للمستلم (Short Address) <span className="text-rose-500 font-bold">*</span></span>
                      <span className="text-[9.5px] font-normal text-slate-400">مثال: YASM2931 أو MALA4510</span>
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        maxLength={8}
                        placeholder="أدخل رمز العنوان الوطني المختصر للمستلم المكون من 4 أحرف و4 أرقام"
                        value={recipientShortAddress}
                        onChange={(e) => setRecipientShortAddress(convertArabicDigitsToEnglish(e.target.value).toUpperCase().replace(/[^A-Z0-9]/gi, ''))}
                        className="w-full rounded-xl border border-slate-150 bg-white py-2 pl-4 pr-10 text-xs font-black text-slate-800 transition focus:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-100 font-mono tracking-widest text-right"
                      />
                      <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-sky-600 font-bold text-[11px]">
                        ADDR
                      </div>
                    </div>

                    {isFetchingShortAddress && (
                      <div className="flex items-center gap-1.5 text-blue-600 text-[10px] font-black animate-pulse mt-1.5">
                        <span className="inline-block w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></span>
                        <span>جاري معالجة وربط العنوان السعودي...</span>
                      </div>
                    )}

                    {shortAddressSuccess && !isFetchingShortAddress && !recipientMapSuccess && (
                      <div className="text-emerald-800 bg-emerald-50/50 border border-emerald-100 p-2.5 rounded-xl text-[10px] font-bold mt-1.5 flex flex-col gap-0.5">
                        <span className="font-extrabold flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" />
                          <span>تم العثور وتعبئة العنوان الوطني بنجاح!</span>
                        </span>
                        <p className="text-[9.5px] text-slate-500 font-sans mr-4">{shortAddressSuccess}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                    <span>اسم المدينة (المستلم)</span>
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="order-recipient-city"
                      type="text"
                      required
                      placeholder="أدخل مدينة المستلم"
                      value={recipientCity}
                      onChange={(e) => setRecipientCity(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <Building className="h-4 w-4" />
                    </div>
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5 flex items-center gap-1">
                    <span>العنوان التفصيلي للتوصيل (الحي، الشارع، رقم المنزل)</span>
                    <span className="text-red-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="order-recipient-address-detail"
                      type="text"
                      required
                      placeholder="أدخل الحي، الشارع، ورقم المنزل أو الشقة للتوصيل بالتفصيل"
                      value={recipientAddressDetail}
                      onChange={(e) => setRecipientAddressDetail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-4 pr-10 text-xs font-medium text-slate-800 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                    />
                    <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none text-slate-400">
                      <MapPin className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Checkbox to save address inside savedAddresses database */}
              <label className="relative inline-flex items-center gap-2.5 select-none cursor-pointer mt-1">
                <input
                  type="checkbox"
                  checked={shouldSaveAddress}
                  onChange={(e) => setShouldSaveAddress(e.target.checked)}
                  className="rounded text-blue-600 border-slate-200 focus:ring-blue-100 cursor-pointer"
                />
                <span className="text-[11px] font-bold text-slate-600">حفظ هذا المستلم في دفتر محفوظاتي ليسهل استدعاؤه بضغطة زر مستقبلاً</span>
              </label>
            </div>

            {/* SHIPMENT CONTENTS & ESTIMATED ITEMS COST SECTION */}
            <div className="space-y-4 border-t border-slate-100 pt-4 text-right">
              <h4 className="text-xs font-black text-slate-800 border-r-4 border-indigo-600 pr-2 leading-none">محتويات الشحنة وقيمة الأغراض الحقيقية</h4>
              
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-655 mb-1.5 flex items-center gap-1.5">
                    <span className="text-blue-600 font-extrabold text-sm">📦</span>
                    <span>تفاصيل محتويات الشحنة / الأغراض</span>
                  </label>
                  <input
                    id="order-shipment-content"
                    type="text"
                    required
                    placeholder="أدخل تفاصيل محتويات وأغراض الشحنة بالتفصيل"
                    value={shipmentContent}
                    onChange={(e) => setShipmentContent(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs font-bold text-slate-800 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="text-[9.5px] text-slate-400 block mt-1 leading-tight">الرجاء كتابة المحتويات بدقة لتجنب الغرامات أو تأخير التخليص الجمركي.</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-655 mb-1.5 flex items-center gap-1.5">
                    <span className="text-blue-600 font-extrabold text-sm">﷼</span>
                    <span>القيمة أو التكلفة التقريبية للأغراض (بالريالSA)</span>
                  </label>
                  <input
                    id="order-items-cost"
                    type="number"
                    min="0"
                    required
                    placeholder="أدخل القيمة الإجمالية التقريبية للأغراض بالريال"
                    value={itemsCost}
                    onChange={(e) => {
                      const val = e.target.value;
                      setItemsCost(val === '' ? '' : Number(val));
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3.5 text-xs font-mono font-bold text-slate-850 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-100"
                  />
                  <span className="text-[9.5px] text-slate-400 block mt-1 leading-tight">القيمة الحقيقية للأغراض مهمة لحصص التأمين وحساب الرسوم والجمارك المسبقة.</span>
                </div>
              </div>
            </div>

            {/* CONDITIONAL PAYMENT MODE DESIGN CONTENT */}
            {paymentMethod === 'bank' ? (
              /* Bank details and Receipt Upload Section */
              <div className="space-y-4 border-t border-slate-100 pt-4 text-right">
                <h4 className="text-xs font-black text-slate-800 border-r-4 border-blue-600 pr-2 leading-none">بيانات الحساب البنكي لأجل التحويل</h4>
                
                {/* Bank Card Info */}
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 space-y-3 shadow-inner">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-slate-200/50 pb-2">
                    <div className="text-xs font-bold text-blue-900">{bankDetails.bankName}</div>
                    <div className="text-[10px] text-slate-550">اسم الحساب: {bankDetails.accountName}</div>
                  </div>
                  
                  <div className="flex flex-col gap-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">رقم الحساب الجاري:</span>
                      <span className="font-mono font-bold text-slate-800">{bankDetails.accountNumber}</span>
                    </div>
                    
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400 font-medium">الآيبان الدولي (IBAN):</span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-slate-800 text-[11px] select-all">{bankDetails.iban}</span>
                        <button
                          id="copy-iban-btn"
                          type="button"
                          onClick={handleCopyIBAN}
                          className="rounded bg-white p-1 text-slate-400 border border-slate-200/60 hover:text-blue-600 transition"
                          title="نسخ رقم الآيبان"
                        >
                          {copyFeedback ? (
                            <span className="text-[9px] text-emerald-600 font-bold px-1 font-sans">تم النسخ!</span>
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Receipt File upload box */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">إرفاق صورة إيصال التحويل المصرفي</label>
                  
                  <div
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 ${
                      dragActive
                        ? 'border-blue-500 bg-blue-50/50'
                        : receiptImage
                        ? 'border-emerald-300 bg-emerald-50/10'
                        : 'border-slate-200 hover:border-slate-350 bg-slate-50/10 hover:bg-slate-55/20'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      id="receipt-file-input"
                      type="file"
                      accept="image/*,application/pdf"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                    
                    {isUploading ? (
                      <div className="space-y-3 py-4" onClick={(e) => e.stopPropagation()}>
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                        <div className="text-xs text-slate-600 font-bold">جاري ضغط ومعالجة الصورة لضمان شحن فائق السرعة...</div>
                      </div>
                    ) : receiptImage ? (
                      <div className="space-y-3" onClick={(e) => e.stopPropagation()}>
                        {receiptImage.startsWith('data:application/pdf') ? (
                          <div className="relative mx-auto max-w-xs overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4 shadow-sm flex flex-col items-center gap-2">
                            <FileText className="h-12 w-12 text-rose-500" />
                            <span className="text-[11px] font-bold text-slate-700 truncate max-w-[200px]" dir="ltr">Bank_Receipt.pdf</span>
                            <a
                              href={receiptImage}
                              download="Bank_Receipt.pdf"
                              className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-[9px] font-bold text-white hover:bg-slate-700 transition"
                            >
                              <span>عرض / تحميل ملف PDF</span>
                            </a>
                            <button
                              id="remove-receipt-pdf"
                              type="button"
                              onClick={() => setReceiptImage('')}
                              className="absolute top-2 right-2 rounded-full bg-red-655 text-white p-1 hover:bg-red-700 shadow-sm"
                              title="حذف الملف"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="relative mx-auto max-w-xs overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                            <img
                              src={receiptImage}
                              alt="إيصال التحويل"
                              referrerPolicy="no-referrer"
                              className="h-32 w-full object-contain p-1"
                            />
                            <button
                              id="remove-receipt-img"
                              type="button"
                              onClick={() => setReceiptImage('')}
                              className="absolute -top-1 -left-1 rounded-full bg-red-600 text-white p-1 hover:bg-red-700 shadow-sm"
                              title="حذف الصورة"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}

                        <div className="text-xs font-bold text-emerald-700 flex items-center justify-center gap-1">
                          {receiptImage.startsWith('data:application/pdf') ? (
                            <FileText className="h-4 w-4" />
                          ) : (
                            <FileImage className="h-4 w-4" />
                          )}
                          <span>تم حفظ والتعرف على مستند الحوالة بنجاح</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[10px] font-bold text-blue-600 hover:underline font-sans"
                        >
                          تغيير الملف المرفق
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                          <Upload className="h-5 w-5" />
                        </div>
                        <div className="text-xs font-medium text-slate-600 font-sans">
                          قم بسحب وإفلات صورة الإيصال أو مستند PDF هنا، أو انقر للتصفح من ملفاتك
                        </div>
                        <p className="text-[10px] text-slate-400">يدعم صيغ الملفات: PDF، JPG، PNG، WEBP (الأقصى 4MB)</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : paymentMethod === 'wallet' ? (
              /* Wallet direct debit confirmation style */
              <div className="space-y-4 border-t border-slate-100 pt-4 text-right">
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/20 p-4 space-y-2">
                  <div className="text-xs font-black text-emerald-800 flex items-center gap-1.5">
                    <span>🪙 السداد المباشر من المحفظة الرقمية</span>
                  </div>
                  <p className="text-[10.5px] leading-relaxed text-slate-605 font-medium">
                    سيتم سداد رسوم بوليصة الشحن هذه بخصم فوري وتلقائي من رصيد محفظتك الرقمية المسبقة الدفع. يرجى التأكد من توفر رصيد كافٍ قبل النقر على تأكيد.
                  </p>
                </div>
              </div>
            ) : null}

            {/* Disclaimer & Submit Button */}
            <div className="border-t border-slate-100 pt-5 space-y-4">
              <p className="text-[10px] text-slate-400 leading-normal font-sans text-right">
                بمجرد النقر فوق الزر أدناه للتأكيد، سيتم حجز الشحنة ونقلها في سجل إدارة شِب قيت كشحنة معلقة "Pending" لتدقيق البيانات والتحصيل المالي آلياً، ثم تزويد بوليصتك الرسمية وتحميلها مباشرة عبر حسابك فوراً.
              </p>

              <div className="flex gap-3">
                <button
                  id="confirm-checkout-btn"
                  type="submit"
                  className="flex-1 rounded-xl bg-[#163A6E] hover:bg-blue-700 text-white py-3 text-xs font-black transition duration-200 shadow-md shadow-blue-200 cursor-pointer"
                >
                  تأكيد وإصدار طلب الشحن فوراً
                </button>
                <button
                  id="cancel-checkout-btn"
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 px-5 text-xs font-bold transition duration-200 cursor-pointer"
                >
                  تراجع
                </button>
              </div>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
