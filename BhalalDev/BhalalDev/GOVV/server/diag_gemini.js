const { GoogleGenAI } = require("@google/genai");
require("dotenv").config();

async function findWorkingModel() {
    const ai = new GoogleGenAI({ 
        apiKey: process.env.GEMINI_API_KEY,
        apiVersion: 'v1beta'
    });
    const models = ['gemini-1.5-flash', 'gemini-1.5-flash-latest', 'gemini-1.0-pro', 'gemini-2.0-flash-exp'];
    
    for (const modelName of models) {
        console.log(`Testing model: ${modelName}...`);
        try {
            const response = await ai.models.generateContent({
                model: modelName,
                contents: "Hello",
            });
            console.log(`✅ ${modelName} works!`);
            return modelName;
        } catch (err) {
            console.log(`❌ ${modelName} failed: ${err.message}`);
        }
    }
}

findWorkingModel();
