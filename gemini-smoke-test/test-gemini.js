import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY;
const prompt = process.argv[2] || "Reply with 'OK' and tell me India's ranking in health sector.";

if (!apiKey) {
  console.error("Missing GEMINI_API_KEY. Pass it inline or set it in .env.");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

async function run() {
  const start = Date.now();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
    });

    const elapsedMs = Date.now() - start;
    console.log(`Success (${elapsedMs} ms):\n`);
    console.log(response.text);
  } catch (err) {
    const elapsedMs = Date.now() - start;
    console.error(`Failed after ${elapsedMs} ms:`);
    console.error("Message:", err?.message || err);
    if (err?.status) console.error("HTTP Status:", err.status);
    if (err?.errorDetails) console.error("Details:", JSON.stringify(err.errorDetails, null, 2));
    process.exitCode = 1;
  }
}

run();