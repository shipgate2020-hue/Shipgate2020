import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { initializeApp } from "firebase/app";
import { getFirestore, doc, getDoc, setDoc } from "firebase/firestore";

const app = express();
const PORT = 3000;
const STORE_PATH = path.join(process.cwd(), "data-store.json");

// Middleware to parse JSON bodies
app.use(express.json({ limit: "25mb" }));

// Initialize Web Firestore client with configuration from firebase-applet-config.json
let db: any = null;
try {
  const configPath = path.join(process.cwd(), "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const firebaseConfig = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    const fbApp = initializeApp(firebaseConfig);
    db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId || "(default)");
    console.log("Web Firestore client initialized successfully for project:", firebaseConfig.projectId);
  }
} catch (error) {
  console.error("Failed to initialize Web Firestore client, operating in local-only mode:", error);
}

// Sequential queue helper to avoid overlapping read/writes (race conditions) to filesystem
let storeQueue = Promise.resolve();

async function runQueued<T>(task: () => Promise<T> | T): Promise<T> {
  const resultPromise = storeQueue.then(task);
  storeQueue = resultPromise.then(() => {}, () => {}); // Catch both success and failure to continue the queue
  return resultPromise;
}

// In-memory cache for the data store to optimize performance and prevent filesystem race conditions
let memoryStore: Record<string, any> | null = null;
let initStorePromise: Promise<Record<string, any>> | null = null;

// Initialize memoryStore safely
async function ensureStoreInitialized(): Promise<Record<string, any>> {
  if (memoryStore) {
    return memoryStore;
  }
  if (initStorePromise) {
    return initStorePromise;
  }

  initStorePromise = (async () => {
    let localData: Record<string, any> = {};
    try {
      if (fs.existsSync(STORE_PATH)) {
        const data = await fs.promises.readFile(STORE_PATH, "utf-8");
        if (data && data.trim()) {
          try {
            localData = JSON.parse(data);
          } catch (e: any) {
            console.error("SyntaxError parsing local store file, resetting with fallback:", e.message);
            localData = {};
          }
        }
      }
    } catch (error) {
      console.error("Error reading local store filesystem:", error);
    }

    if (!db) {
      memoryStore = localData;
      return localData;
    }

    try {
      const docRef = doc(db, "config", "sharedStore");
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        const dbData = docSnap.data() || {};
        if (Object.keys(dbData).length > 0) {
          memoryStore = dbData;
          // Sync local cache file asynchronously in the queue
          runQueued(() => fs.promises.writeFile(STORE_PATH, JSON.stringify(dbData, null, 2), "utf-8")).catch(() => {});
          return dbData;
        }
      }
      
      // Seed database on first boot if Firestore is empty but local dataset is healthy
      if (Object.keys(localData).length > 0) {
        console.log("Syncing database with initial local dataset...");
        await setDoc(docRef, localData);
      }
      memoryStore = localData;
      return localData;
    } catch (error) {
      console.error("Firestore initialization read failed, using local filesystem fallback:", error);
      memoryStore = localData;
      return localData;
    }
  })();

  return initStorePromise;
}

// Helper to read storage safely
async function readStore(): Promise<Record<string, any>> {
  return ensureStoreInitialized();
}

// Helper to write storage safely
async function writeStore(data: Record<string, any>): Promise<void> {
  memoryStore = data;

  // Queue filesystem writers sequentially to avoid overlapping file truncation and partial reads
  runQueued(async () => {
    try {
      await fs.promises.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
    } catch (error) {
      console.error("Error writing store locally:", error);
    }
  }).catch(() => {});

  if (!db) {
    return;
  }

  // Synchronize with Firestore asynchronously
  try {
    const docRef = doc(db, "config", "sharedStore");
    await setDoc(docRef, data);
    console.log("Successfully synchronized updates with Google Cloud Firestore database!");
  } catch (error) {
    console.error("Firestore write failed, operating on local model only:", error);
  }
}

// API Routes
app.get("/api/data", async (req, res) => {
  const store = await readStore();
  res.json(store);
});

app.post("/api/data", async (req, res) => {
  try {
    const newData = req.body || {};
    
    await runQueued(async () => {
      const store = await readStore();
      const updatedStore = { ...store, ...newData };
      await writeStore(updatedStore);
    });

    res.json({ success: true, count: Object.keys(newData).length });
  } catch (err: any) {
    res.status(500).json({ error: err.message || "Failed to save data" });
  }
});

// Arabic-to-English City Translation Helper for major KSA cities
function translateCityToEnglish(city: string): string {
  if (!city) return "";
  const cleanCity = city.trim().toLowerCase();
  
  const translations: { [key: string]: string } = {
    // Saudi Major Cities
    "الرياض": "Riyadh",
    "riyadh": "Riyadh",
    "جدة": "Jeddah",
    "جدة ": "Jeddah",
    "جدة.": "Jeddah",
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
    "جيزان ": "Jizan",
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

  // Look for partial match
  for (const [arabic, english] of Object.entries(translations)) {
    if (cleanCity.includes(arabic) || arabic.includes(cleanCity)) {
      return english;
    }
  }

  return city.charAt(0).toUpperCase() + city.slice(1);
}

// Memory cache for OTO token to avoid refreshing on every request
let cachedOtoAccessToken: string | null = null;
let cachedOtoTokenExpireTime: number = 0; // ms epoch timestamp

// Helper to retrieve OTO Access Token via two-step auth
async function getOtoAccessToken(): Promise<string> {
  const now = Date.now();
  if (cachedOtoAccessToken && now < cachedOtoTokenExpireTime) {
    console.log("[OTO Auth] Using cached OTO access token.");
    return cachedOtoAccessToken;
  }

  // Read refresh token from OTO_REFRESH_TOKEN or OTO_API_KEY as a fallback
  const refreshToken = (process.env.OTO_REFRESH_TOKEN || process.env.OTO_API_KEY || "").trim();

  if (!refreshToken || refreshToken === "YOUR_OTO_REFRESH_TOKEN" || refreshToken === "YOUR_OTO_API_KEY") {
    throw new Error("OTO_REFRESH_TOKEN or OTO_API_KEY is not configured in environment/secrets.");
  }

  console.log("[OTO Auth] POSTing refresh token to OTO...");
  const response = await fetch("https://api.tryoto.com/rest/v2/refreshToken", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ refresh_token: refreshToken })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OTO refreshToken API responded with status ${response.status}: ${errorText}`);
  }

  const data = await response.json();
  if (!data || !data.access_token) {
    throw new Error("OTO refreshToken response did not include a valid access_token.");
  }

  cachedOtoAccessToken = data.access_token;
  // Cache for 55 minutes
  cachedOtoTokenExpireTime = Date.now() + 55 * 60 * 1000;
  console.log("[OTO Auth] Successfully fetched and cached new access token.");
  return cachedOtoAccessToken;
}

// OTO Shipping API Rates Proxy Route
app.post("/api/oto/rates", async (req, res) => {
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
    const {
      sender_city,
      delivery_city,
      weight = 1,
      length = 10,
      width = 10,
      height = 10
    } = req.body;

    // Automatically translate city names to English
    const englishSenderCity = translateCityToEnglish(sender_city || "Riyadh");
    const englishDeliveryCity = translateCityToEnglish(delivery_city || "Jeddah");

    // 1. Authenticate & Obtain Bearer Token
    let accessToken: string;
    try {
      accessToken = await getOtoAccessToken();
    } catch (authError: any) {
      console.warn("[OTO Proxy] Authentication failed. Returning mock rates gracefully:", authError.message);
      return res.json({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "تم توليد أسعار شحن تجريبية جراء عدم تهيئة أو فشل مفتاح OTO"
      });
    }

    // 2. Prepare OTO v2 rate calculation payload body shape EXACTLY as specified in instructions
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

    console.log("[OTO Proxy] Sending checkOTODeliveryFee request to OTO API...");
    const response = await fetch("https://api.tryoto.com/rest/v2/checkOTODeliveryFee", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${accessToken}`
      },
      body: JSON.stringify(ratePayload)
    });

    if (!response.ok) {
      const errorResponseText = await response.text();
      console.warn(`[OTO Proxy] Direct API responded with status ${response.status}. Returning mock rates:`, errorResponseText);
      return res.json({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "استجابة غير ناجحة من بوابة OTO، تم الرجوع للنموذج التجريبي موازنة للشحن."
      });
    }

    const data = await response.json();
    let ratesList: any[] = [];
    if (data && data.results && Array.isArray(data.results)) {
      ratesList = data.results;
    } else if (data && data.rates && Array.isArray(data.rates)) {
      ratesList = data.rates;
    }

    if (ratesList.length === 0) {
      console.warn("[OTO Proxy] No active rates returned from OTO. Returning mock rates gracefully.");
      return res.json({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "لم تتوفر عروض مع OTO، تم استدعاء أسعار تمثيلية."
      });
    }

    // Format results to extract names and logos cleanly
    const formattedRates = ratesList.map((rateItem: any) => {
      const carrierName = rateItem.carrierName || 
                         (rateItem.carrier && rateItem.carrier.name) || 
                         rateItem.carrier_name || 
                         "شركة شحن";
                         
      const carrierCode = rateItem.carrierCode || 
                         (rateItem.carrier && rateItem.carrier.code) || 
                         rateItem.carrier_code || 
                         "carrier";

      const deliveryFee = typeof rateItem.delivery_fee !== "undefined" ? Number(rateItem.delivery_fee) : 
                          typeof rateItem.price !== "undefined" ? Number(rateItem.price) : 25;

      const logoUrl = rateItem.logo || 
                      (rateItem.carrier && rateItem.carrier.logo) || 
                      `https://www.tryoto.com/wp-content/uploads/2021/04/${carrierCode.toLowerCase()}.png`;

      return {
        carrier_code: carrierCode,
        carrier_name: carrierName,
        price: deliveryFee,
        delivery_fee: deliveryFee,
        currency: rateItem.currency || "SAR",
        expected_delivery: rateItem.expected_delivery_date || rateItem.expected_delivery || "2-4 أيام عمل",
        logo: logoUrl
      };
    });

    return res.json({
      success: true,
      is_mock: false,
      results: formattedRates
    });

  } catch (error: any) {
    console.warn("Unexpected error connecting to OTO shipping API. Returning mock rates:", error);
    return res.json({
      success: true,
      is_mock: true,
      results: mockRates,
      message: "حدث عارض أثناء جلب أسعار OTO، تم تشغيل عروض افتراضية جاهزة."
    });
  }
});


// Vite / static middleware setup
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://0.0.0.0:${PORT}`);
  });
}

setupVite();
