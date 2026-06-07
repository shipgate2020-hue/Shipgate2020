import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const STORE_PATH = path.join(process.cwd(), "data-store.json");

// Middleware to parse JSON bodies
app.use(express.json({ limit: "25mb" }));

// Helper to read storage safely
async function readStore(): Promise<Record<string, any>> {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      return {};
    }
    const data = await fs.promises.readFile(STORE_PATH, "utf-8");
    return JSON.parse(data || "{}");
  } catch (error) {
    console.error("Error reading store:", error);
    return {};
  }
}

// Helper to write storage safely
async function writeStore(data: Record<string, any>): Promise<void> {
  try {
    await fs.promises.writeFile(STORE_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing store:", error);
  }
}

// Sequential queue helper to avoid overlapping read/writes (race conditions) to filesystem
let storeQueue = Promise.resolve();

async function runQueued<T>(task: () => Promise<T> | T): Promise<T> {
  const resultPromise = storeQueue.then(task);
  storeQueue = resultPromise.then(() => {}, () => {}); // Catch both success and failure to continue the queue
  return resultPromise;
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
