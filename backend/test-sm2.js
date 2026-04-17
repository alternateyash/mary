import Supermemory from 'supermemory';
import dotenv from 'dotenv';
dotenv.config();

async function run() {
  const supermemory = new Supermemory({ apiKey: process.env.SUPERMEMORY_API_KEY });
  const memResponse = await supermemory.search.documents({ q: "Yash" });
  console.log(JSON.stringify(memResponse.results[0], null, 2));
}
run();
