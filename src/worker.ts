// Cloudflare Worker Entry Point supporting both OTO API, config data and standard Assets fallback
import firebaseConfig from "../firebase-applet-config.json";

// Types
export interface Env {
  OTO_REFRESH_TOKEN?: string;
  OTO_API_KEY?: string;
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

// Memory Cache for OTO Access Token inside Worker Instance
let cachedOtoAccessToken: string | null = null;
let cachedOtoTokenExpireTime: number = 0; // ms epoch timestamp

// Firestore REST configurations
const projectId = firebaseConfig.projectId;
const databaseId = (firebaseConfig as any).firestoreDatabaseId || "(default)";
const firestoreUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents/config/sharedStore`;

// Utility: parse Firestore fields to normal JSON
function parseFirestoreValue(valObj: any): any {
  if (!valObj) return undefined;
  if ("stringValue" in valObj) return valObj.stringValue;
  if ("booleanValue" in valObj) return valObj.booleanValue;
  if ("integerValue" in valObj) return parseInt(valObj.integerValue, 10);
  if ("doubleValue" in valObj) return parseFloat(valObj.doubleValue);
  if ("nullValue" in valObj) return null;
  if ("arrayValue" in valObj) {
    const values = valObj.arrayValue.values || [];
    return values.map(parseFirestoreValue);
  }
  if ("mapValue" in valObj) {
    return fromFirestore(valObj.mapValue.fields || {});
  }
  return undefined;
}

function fromFirestore(fields: any = {}): any {
  const result: any = {};
  for (const [key, value] of Object.entries(fields)) {
    result[key] = parseFirestoreValue(value);
  }
  return result;
}

// Utility: convert normal JSON to Firestore fields
function toFirestoreValue(value: any): any {
  if (value === null) return { nullValue: null };
  if (typeof value === "string") return { stringValue: value };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") {
    if (Number.isInteger(value)) {
      return { integerValue: String(value) };
    }
    return { doubleValue: value };
  }
  if (Array.isArray(value)) {
    return {
      arrayValue: {
        values: value.map(toFirestoreValue).filter(v => v !== undefined)
      }
    };
  }
  if (typeof value === "object") {
    return {
      mapValue: {
        fields: toFirestore(value).fields
      }
    };
  }
  return undefined;
}

function toFirestore(obj: any): any {
  const fields: any = {};
  for (const [key, value] of Object.entries(obj)) {
    const fValue = toFirestoreValue(value);
    if (fValue !== undefined) {
      fields[key] = fValue;
    }
  }
  return { fields };
}

// Search translation of cities from Arabic to English
function translateCityToEnglish(city: string): string {
  if (!city) return "";
  const cleanCity = city.trim().toLowerCase();
  
  const translations: { [key: string]: string } = {
    "الرياض": "Riyadh",
    "riyadh": "Riyadh",
    "جدة": "Jeddah",
    "jeddah": "Jeddah",
    "الدمام": "Dammam",
    "dammam": "Dammam",
    "الخبر": "Khobar",
    "khobar": "Khobar",
    "الجبيل": "Jubail",
    "jubail": "Jubail",
    "مكة": "Makkah",
    "مكه": "Makkah",
    "مكة المكرمة": "Makkah",
    "makkah": "Makkah",
    "mecca": "Makkah",
    "المدينة": "Madinah",
    "المدينه": "Madinah",
    "المدينة المنورة": "Madinah",
    "madinah": "Madinah",
    "medina": "Madinah",
    "الهفوف": "Hofuf",
    "hofuf": "Hofuf",
    "الطائف": "Taif",
    "الطايف": "Taif",
    "taif": "Taif",
    "تبوك": "Tabuk",
    "tabuk": "Tabuk",
    "خميس مشيط": "Khamis Mushait",
    "خميس": "Khamis Mushait",
    "khamis mushait": "Khamis Mushait",
    "حائل": "Hail",
    "حايل": "Hail",
    "hail": "Hail",
    "نجران": "Najran",
    "najran": "Najran",
    "أبها": "Abha",
    "ابها": "Abha",
    "abha": "Abha",
    "جيزان": "Jizan",
    "jizan": "Jizan",
    "جازان": "Jizan",
    "بريدة": "Buraidah",
    "بريده": "Buraidah",
    "buraidah": "Buraidah",
    "عنيزة": "Unaizah",
    "عنيزه": "Unaizah",
    "unaizah": "Unaizah",
    "القطيف": "Qatif",
    "qatif": "Qatif",
    "ينبع": "Yanbu",
    "yanbu": "Yanbu",
    "الخرج": "Kharj",
    "kharj": "Kharj",
    "عرعر": "Arar",
    "arar": "Arar",
    "سكاكا": "Sakaka",
    "sakaka": "Sakaka",
    "الباحة": "Al Bahah",
    "الباحه": "Al Bahah",
    "al bahah": "Al Bahah",
    "القريات": "Gurayat",
    "gurayat": "Gurayat",
    "بيشة": "Bisha",
    "بيشه": "Bisha",
    "bisha": "Bisha",
    "الزلفي": "Zulfi",
    "zulfi": "Zulfi",
    "الاحساء": "Al Ahsa",
    "الأحساء": "Al Ahsa",
    "al ahsa": "Al Ahsa",
    "المنطقة": "Eastern Province",
    "الشرقية": "Eastern Province"
  };

  if (translations[cleanCity]) {
    return translations[cleanCity];
  }

  for (const [arabic, english] of Object.entries(translations)) {
    if (cleanCity.includes(arabic) || arabic.includes(cleanCity)) {
      return english;
    }
  }

  return city.charAt(0).toUpperCase() + city.slice(1);
}

// OTO Access Token helper built exactly as specified
async function getOtoAccessToken(otoRefreshToken: string): Promise<string> {
  const now = Date.now();
  if (cachedOtoAccessToken && now < cachedOtoTokenExpireTime) {
    return cachedOtoAccessToken;
  }

  const refreshToken = (otoRefreshToken || "").trim();
  if (!refreshToken) {
    throw new Error("No OTO refresh token available.");
  }

  const response = await fetch("https://api.tryoto.com/rest/v2/refreshToken", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ refresh_token: refreshToken })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OTO refreshToken response ${response.status}: ${text}`);
  }

  const data = await response.json() as any;
  if (!data || !data.access_token) {
    throw new Error("OTO response lacked access_token.");
  }

  cachedOtoAccessToken = data.access_token;
  cachedOtoTokenExpireTime = Date.now() + 55 * 60 * 1000;
  return cachedOtoAccessToken;
}

// Standard helper to respond standard JSON
function jsonResponse(data: any, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json;charset=UTF-8",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "*",
      "Access-Control-Allow-Methods": "*"
    }
  });
}

// Cloudflare Worker Default Handler
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 1. CORS Preflight Pre-emption
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Headers": "*",
          "Access-Control-Allow-Methods": "*",
          "Access-Control-Max-Age": "86400"
        }
      });
    }

    // 2. Route MATCH - GET /api/data
    if (url.pathname === "/api/data" && request.method === "GET") {
      try {
        const res = await fetch(firestoreUrl);
        if (res.status === 404) {
          return jsonResponse({});
        }
        if (!res.ok) {
          return jsonResponse({ error: `Firestore error ${res.status}` }, res.status);
        }
        const data = await res.json() as any;
        const store = fromFirestore(data.fields || {});
        return jsonResponse(store);
      } catch (err: any) {
        return jsonResponse({ error: err.message || "Failed to retrieve configuration" }, 500);
      }
    }

    // 3. Route MATCH - POST /api/data
    if (url.pathname === "/api/data" && request.method === "POST") {
      try {
        const newData = await request.json() as any;
        
        // Fetch current collection doc to merge
        let currentStore: any = {};
        const fetchRes = await fetch(firestoreUrl);
        if (fetchRes.ok) {
          const fetchObj = await fetchRes.json() as any;
          currentStore = fromFirestore(fetchObj.fields || {});
        }

        const mergedStore = { ...currentStore, ...newData };
        const payload = toFirestore(mergedStore);

        const patchRes = await fetch(firestoreUrl, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });

        if (!patchRes.ok) {
          return jsonResponse({ error: `Firestore write status ${patchRes.status}` }, patchRes.status);
        }
        return jsonResponse({ success: true, count: Object.keys(newData).length });
      } catch (err: any) {
        return jsonResponse({ error: err.message || "Failed to edit configuration" }, 500);
      }
    }

    // 4. Route MATCH - POST /api/oto/rates
    if (url.pathname === "/api/oto/rates" && request.method === "POST") {
      const mockRates = [
        {
          carrier_code: "aramex",
          carrier_name: "أرامكس (Aramex)",
          price: 24.50,
          delivery_fee: 24.50,
          currency: "SAR",
          expected_delivery: "خلال 2-4 أيام عمل",
          logo: "https://www.tryoto.com/wp-content/uploads/2021/04/Aramex.png"
        },
        {
          carrier_code: "dhl",
          carrier_name: "دي اتش ال (DHL Express)",
          price: 49.00,
          delivery_fee: 49.00,
          currency: "SAR",
          expected_delivery: "خلال 1-2 أيام عمل (شحن سريع)",
          logo: "https://www.tryoto.com/wp-content/uploads/2021/04/dhl-logo.png"
        },
        {
          carrier_code: "smsa",
          carrier_name: "سمسا إكسبريس (SMSA)",
          price: 28.00,
          delivery_fee: 28.00,
          currency: "SAR",
          expected_delivery: "خلال 2-3 أيام عمل",
          logo: "https://www.tryoto.com/wp-content/uploads/2021/04/smsa.png"
        },
        {
          carrier_code: "spl",
          carrier_name: "سبل - البريد السعودي (SPL)",
          price: 19.00,
          delivery_fee: 19.00,
          currency: "SAR",
          expected_delivery: "خلال 3-5 أيام عمل",
          logo: "https://www.tryoto.com/wp-content/uploads/2021/11/SPL-Logo.png"
        },
        {
          carrier_code: "fastlo",
          carrier_name: "فاستلو (Fastlo)",
          price: 25.00,
          delivery_fee: 25.00,
          currency: "SAR",
          expected_delivery: "خلال 1-3 أيام عمل",
          logo: "https://fastlo.com/favicon.png"
        }
      ];

      try {
        const bodyInput = await request.json() as any;
        const {
          sender_city,
          delivery_city,
          weight = 1,
          length = 10,
          width = 10,
          height = 10
        } = bodyInput;

        const englishSenderCity = translateCityToEnglish(sender_city || "Riyadh");
        const englishDeliveryCity = translateCityToEnglish(delivery_city || "Jeddah");

        // Authenticate via environment secrecy
        const otoRefreshToken = (env.OTO_REFRESH_TOKEN || env.OTO_API_KEY || "").trim();
        if (!otoRefreshToken || otoRefreshToken === "YOUR_OTO_REFRESH_TOKEN" || otoRefreshToken === "YOUR_OTO_API_KEY") {
          console.warn("[Worker OTO] Refresh token not loaded in variables. Falling back to mock rates.");
          return jsonResponse({
            success: true,
            is_mock: true,
            results: mockRates,
            message: "تم توليد أسعار شحن تجريبية جراء عدم تهيئة مفتاح OTO في متغيرات Cloudflare بيئياً."
          });
        }

        let accessToken: string;
        try {
          accessToken = await getOtoAccessToken(otoRefreshToken);
        } catch (authError: any) {
          console.error("[Worker OTO Auth] Auth failed:", authError.message);
          return jsonResponse({
            success: true,
            is_mock: true,
            results: mockRates,
            message: "تم توليد أسعار شحن تجريبية جراء تعذر مصادقة OTO: " + authError.message
          });
        }

        const ratePayload = {
          originCity: englishSenderCity,
          destinationCity: englishDeliveryCity,
          boxes: [
            {
              width: Number(width || 10),
              length: Number(length || 10),
              height: Number(height || 10),
              weight: Number(weight || 1),
              boxName: "Box1"
            }
          ]
        };

        const response = await fetch("https://api.tryoto.com/rest/v2/checkOTODeliveryFee", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${accessToken}`
          },
          body: JSON.stringify(ratePayload)
        });

        if (!response.ok) {
          const errText = await response.text();
          console.warn("[Worker OTO Rate API] API status " + response.status + ": " + errText);
          return jsonResponse({
            success: true,
            is_mock: true,
            results: mockRates,
            message: "الجهة المقدمة لـ OTO تواجه عطلاً. تم تشغيل عروض افتراضية."
          });
        }

        const data = await response.json() as any;
        let ratesList: any[] = [];
        if (data && data.results && Array.isArray(data.results)) {
          ratesList = data.results;
        } else if (data && data.rates && Array.isArray(data.rates)) {
          ratesList = data.rates;
        }

        if (ratesList.length === 0) {
          return jsonResponse({
            success: true,
            is_mock: true,
            results: mockRates,
            message: "لم تتوفر عروض تطابق طلبك مع OTO، تم عرض نموذج تجريبي."
          });
        }

        const formattedRates = ratesList.map((rateItem: any) => {
          const carrierName = rateItem.carrierName || 
                             rateItem.carrier_name || 
                             rateItem.carrierCode || 
                             "شركة شحن";
          const priceVal = Number(rateItem.price || rateItem.delivery_fee || 35);
          const expectedDays = rateItem.expected_delivery || rateItem.delivery_days || "2-4 أيام";
          const carrierCode = rateItem.carrierCode || rateItem.carrier_code || "aramex";
          
          let carrierLogo = rateItem.logo || rateItem.carrier_logo || "";
          if (!carrierLogo || carrierLogo.trim() === "") {
            carrierLogo = `https://www.tryoto.com/wp-content/uploads/2021/04/${carrierCode.toLowerCase()}.png`;
          }

          return {
            carrier_code: carrierCode.toLowerCase(),
            carrier_name: carrierName,
            price: priceVal,
            delivery_fee: priceVal,
            currency: rateItem.currency || "SAR",
            expected_delivery: (typeof expectedDays === "number") ? `خلال ${expectedDays} أيام` : expectedDays,
            logo: carrierLogo
          };
        });

        return jsonResponse({
          success: true,
          is_mock: false,
          results: formattedRates
        });

      } catch (err: any) {
        console.error("[Worker OTO handler error]:", err);
        return jsonResponse({
          success: true,
          is_mock: true,
          results: mockRates,
          message: "حدث خطأ غير متوقع. تم الرجوع للنموذج العشري تيسيراً."
        });
      }
    }

    // 5. Fallback serving through static asset binding
    return env.ASSETS.fetch(request);
  }
};
