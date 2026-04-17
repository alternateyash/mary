import Supermemory from 'supermemory';
import dotenv from 'dotenv';
dotenv.config();

async function testSupermemory() {
  try {
    console.log("Testing Supermemory with key prefix:", process.env.SUPERMEMORY_API_KEY ? process.env.SUPERMEMORY_API_KEY.substring(0, 5) : "MISSING");
    
    const supermemory = new Supermemory({
      apiKey: process.env.SUPERMEMORY_API_KEY || 'placeholder',
    });

    console.log("1. Adding a memory...");
    await supermemory.add({ content: "Yash's favorite color is mathematically calculated purple" });
    console.log("✅ Added successfully.");

    console.log("2. Searching memory for 'Yash'...");
    const memResponse = await supermemory.search.documents({ q: "Yash" });
    console.log("✅ Search successful! Found:", memResponse.results.length, "results.");
    
    if (memResponse.results.length > 0) {
      console.log("Top result:", memResponse.results[0].content);
    }
  } catch (error) {
    console.error("❌ Supermemory failed:");
    if (error.response) {
      console.error(error.response.status, error.response.data);
    } else {
      console.error(error.message);
    }
  }
}

testSupermemory();
