const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

async function testFixed() {
    const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        apiVersion: 'v1beta'
    });
    
    try {
        console.log("Testing with structured contents...");
        const response = await ai.models.generateContent({
            model: 'models/gemini-1.5-flash',
            contents: [{ role: 'user', parts: [{ text: 'Return {"status": "ok"} in JSON.' }] }]
        });
        console.log("✅ Success!", response.text);
    } catch (err) {
        console.log("❌ Failed:", err.message);
        if (err.stack) console.log(err.stack);
    }
}

testFixed();
