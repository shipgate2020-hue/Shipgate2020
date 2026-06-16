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

// OTO Shipping API Rates Proxy Route
app.post("/api/oto/rates", async (req, res) => {
  try {
    const {
      sender_city,
      sender_country = "SA",
      delivery_city,
      delivery_country = "SA",
      weight = 1,
      length = 10,
      width = 10,
      height = 10,
      packages = [],
      payment_method = "paid",
      amount = 100
    } = req.body;

    const otoApiKey = (req.body.apiKey && req.body.apiKey.trim() !== "") ? req.body.apiKey : process.env.OTO_API_KEY;

    if (!otoApiKey || otoApiKey.trim() === "" || otoApiKey === "YOUR_OTO_API_KEY") {
      // If OTO API KEY is empty or not configured, return realistic calculated fallback carrier rates.
      console.log("OTO_API_KEY is not configured in secrets. Returning highly realistic calculated fallback carrier rates.");
      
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
        }
      ];

      return res.json({
        success: true,
        is_mock: true,
        results: mockRates,
        message: "تم توليد أسعار شحن تجريبية لأنك لم تُدخل مفتاح API الخاص بـ OTO في إعدادات التطبيق الإدارية بعد."
      });
    }

    // Automatically translate city names to English (required by TryOTO)
    const englishSenderCity = translateCityToEnglish(sender_city || "Riyadh");
    const englishDeliveryCity = translateCityToEnglish(delivery_city || "Jeddah");

    // Call tryoto.com real API
    // We send both flat and nested schemas, including custom package dimensions and carton details to support any OTO API version v1/v2!
    const payload = {
      sender_city: englishSenderCity,
      sender_country,
      delivery_city: englishDeliveryCity,
      delivery_country,
      weight: Number(weight || 1),
      payment_method,
      amount: Number(amount || 100),
      sender: {
        city: englishSenderCity,
        country: sender_country
      },
      recipient: {
        city: englishDeliveryCity,
        country: delivery_country
      },
      dimensions: {
        length: Number(length || 10),
        width: Number(width || 10),
        height: Number(height || 10)
      },
      packages: Array.isArray(packages) && packages.length > 0 ? packages.map(pkg => ({
        weight: Number(pkg.weight || weight || 1),
        length: Number(pkg.length || length || 10),
        width: Number(pkg.width || width || 10),
        height: Number(pkg.height || height || 10)
      })) : [
        {
          weight: Number(weight || 1),
          length: Number(length || 10),
          width: Number(width || 10),
          height: Number(height || 10)
        }
      ]
    };

    let response: any = null;
    let data: any = null;
    let success = false;
    let lastError = "لم يتم الحصول على استجابة ناجحة من بوابات OTO المختلفة";

    // Standard list of potential tryoto live rate API endpoints
    const endpoints = [
      "https://apis.tryoto.com/v2/checkOTODeliveryFee",
      "https://apis.tryoto.com/rest/v2/checkOTODeliveryFee",
      "https://api.tryoto.com/rest/v2/checkOTODeliveryFee",
      "https://apis.tryoto.com/v1/shipping/rates",
      "https://api.tryoto.com/rest/v1/shipping/rates",
      "https://api.tryoto.com/v1/shipping/rates"
    ];

    for (const url of endpoints) {
      try {
        console.log(`[OTO Proxy] Attempting URL: ${url}`);
        const resObj = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${otoApiKey.trim()}`
          },
          body: JSON.stringify(payload)
        });

        const resText = await resObj.text();
        let resData: any = null;
        const contentType = resObj.headers.get("content-type") || "";
        
        if (contentType.includes("application/json")) {
          try {
            resData = JSON.parse(resText);
          } catch (jsonErr: any) {
            console.error(`[OTO Proxy] Failed to parse JSON response from ${url}:`, jsonErr.message);
          }
        } else {
          console.warn(`[OTO Proxy] Non-JSON format received from ${url}, status: ${resObj.status}`);
        }

        console.log(`[OTO Proxy] URL ${url} response status:`, resObj.status);

        if (resObj.ok && resData && (resData.success !== false) && (resData.rates || resData.results)) {
          response = resObj;
          data = resData;
          success = true;
          break; // Found functioning endpoint!
        } else {
          lastError = resData?.message || resData?.error || `بوابة OTO في ${url} سجلت الكود ${resObj.status}`;
        }
      } catch (err: any) {
        console.error(`[OTO Proxy] Error invoking endpoint ${url}:`, err.message);
        lastError = err.message;
      }
    }

    if (!success || !response) {
      return res.status(response ? response.status : 400).json({
        success: false,
        error: lastError || "تعذر العثور على بوابة تفويض صالحة لـ OTO. يرجى مراجعة صلاحية الرمز.",
        raw: data
      });
    }

    // Standardize OTO response so the frontend receives a reliable results array
    let ratesList: any[] = [];

    if (data && data.results && Array.isArray(data.results)) {
      ratesList = data.results;
    } else if (data && data.rates && Array.isArray(data.rates)) {
      ratesList = data.rates;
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
    console.error("Error connecting to OTO shipping API:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "فشل الاتصال بخادم OTO جراء خطأ داخلي"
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
