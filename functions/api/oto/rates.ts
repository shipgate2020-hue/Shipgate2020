interface Env {
  OTO_REFRESH_TOKEN?: string;
  OTO_API_KEY?: string;
}

// Translations helper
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
    "مكة": "Makkah",
    "مكة المكرمة": "Makkah",
    "makkah": "Makkah",
    "المدينة": "Madinah",
    "المدينة المنورة": "Madinah",
    "madinah": "Madinah",
    "الهفوف": "Hofuf",
    "الاحساء": "Ahsa",
    "الأحساء": "Ahsa",
    "ahsa": "Ahsa",
    "الطائف": "Taif",
    "taif": "Taif",
    "خميس مشيط": "Khamis Mushait",
    "khamis": "Khamis Mushait",
    "القطيف": "Qatif",
    "qatif": "Qatif",
    "حائل": "Hail",
    "hail": "Hail",
    "تبوك": "Tabuk",
    "tabuk": "Tabuk",
    "الجبيل": "Jubail",
    "jubail": "Jubail",
    "الخرج": "Kharj",
    "kharj": "Kharj",
    "عسير": "Abha",
    "أبها": "Abha",
    "abha": "Abha",
    "نجران": "Najran",
    "najran": "Najran",
    "ينبع": "Yanbu",
    "yanbu": "Yanbu",
    "جيزان": "Jizan",
    "جازان": "Jizan",
    "jizan": "Jizan",
    "عرعر": "Arar",
    "arar": "Arar",
    "الرس": "Rass",
    "الباحة": "Baha",
    "baha": "Baha"
  };

  for (const [key, val] of Object.entries(translations)) {
    if (cleanCity.includes(key)) {
      return val;
    }
  }
  return city;
}

let cachedOtoAccessToken: string | null = null;
let cachedOtoTokenExpireTime: number = 0; // ms epoch timestamp

async function getOtoAccessToken(refreshToken: string): Promise<string> {
  const now = Date.now();
  if (cachedOtoAccessToken && cachedOtoTokenExpireTime > now + 60000) {
    return cachedOtoAccessToken;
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
  const expiresIn = Number(data.expires_in || 3600); // in seconds
  cachedOtoTokenExpireTime = now + (expiresIn * 1000);
  return cachedOtoAccessToken!;
}

// Handler for custom rates POST
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const mockRates = [
    {
      carrier_code: "aramex",
      carrier_name: "أرامكس Aramex",
      price: 35,
      delivery_fee: 35,
      currency: "SAR",
      expected_delivery: "خلال 2-4 أيام عمل",
      logo: "https://www.tryoto.com/wp-content/uploads/2021/04/aramex.png"
    },
    {
      carrier_code: "smsa",
      carrier_name: "سمسا SMSA Express",
      price: 40,
      delivery_fee: 40,
      currency: "SAR",
      expected_delivery: "خلال 1-3 أيام عمل",
      logo: "https://www.tryoto.com/wp-content/uploads/2021/04/smsa.png"
    },
    {
      carrier_code: "fastlo",
      carrier_name: "فاستلو Fastlo",
      price: 30,
      delivery_fee: 30,
      currency: "SAR",
      expected_delivery: "خلال 1-3 أيام عمل",
      logo: "https://fastlo.com/favicon.png"
    }
  ];

  try {
    const bodyInput = await request.json() as any;
    const {
      originCity = "Riyadh",
      destinationCity = "Jeddah",
      weight = 1,
      length = 10,
      width = 10,
      height = 10
    } = bodyInput;

    const englishSenderCity = translateCityToEnglish(originCity);
    const englishDeliveryCity = translateCityToEnglish(destinationCity);

    // Authenticate via environment secrecy
    const otoRefreshToken = (env.OTO_REFRESH_TOKEN || env.OTO_API_KEY || "").trim();
    if (!otoRefreshToken || otoRefreshToken === "YOUR_OTO_REFRESH_TOKEN" || otoRefreshToken === "YOUR_OTO_API_KEY" || otoRefreshToken === "") {
      return new Response(JSON.stringify({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "تم تشغيل العروض الافتراضية جراء عدم تهيئة مفاتيح OTO بيئياً بـ Cloudflare."
      }), {
        headers: { "Content-Type": "application/json;charset=UTF-8" }
      });
    }

    let accessToken: string;
    try {
      accessToken = await getOtoAccessToken(otoRefreshToken);
    } catch (authError: any) {
      return new Response(JSON.stringify({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "تم تشغيل العروض الافتراضية جراء تعذر مصادقة OTO: " + authError.message
      }), {
        headers: { "Content-Type": "application/json;charset=UTF-8" }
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
      return new Response(JSON.stringify({
        success: true,
        is_mock: true,
        results: mockRates,
        message: `الجهة المقدمة لـ OTO اعتذرت برمز ${response.status}: ${errText}`
      }), {
        headers: { "Content-Type": "application/json;charset=UTF-8" }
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
      return new Response(JSON.stringify({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "لم تتوفر عروض لمدينتك بالتحديد، تم إرجاع الخيارات الشائعة."
      }), {
        headers: { "Content-Type": "application/json;charset=UTF-8" }
      });
    }

    const formattedRates = ratesList.map((rateItem: any) => {
      const carrierName = rateItem.carrierName || rateItem.carrier_name || rateItem.carrierCode || "شركة شحن";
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

    return new Response(JSON.stringify({
      success: true,
      is_mock: false,
      results: formattedRates
    }), {
      headers: { "Content-Type": "application/json;charset=UTF-8" }
    });

  } catch (err: any) {
    return new Response(JSON.stringify({
      success: true,
      is_mock: true,
      results: mockRates,
      message: "حدث خطأ داخلي في المنصة: " + err.message
    }), {
      headers: { "Content-Type": "application/json;charset=UTF-8" }
    });
  }
};
