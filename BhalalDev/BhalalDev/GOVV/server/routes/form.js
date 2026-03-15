const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

router.post("/analyze-form", async (req, res) => {
    console.log("🚀 ANTI-GRAVITY: ENTERED /api/analyze-form");
    const { url, domain, fields } = req.body;

    if (!fields || !Array.isArray(fields)) {
        return res.status(400).json({ error: "No fields provided" });
    }

    if (!process.env.SARVAM_API_KEY) {
        return res.status(500).json({ error: "Sarvam API Key missing in server/.env" });
    }

    try {
        console.log(`🔍 Analyzing form fields for ${domain} via Sarvam AI...`);
        const apiKey = process.env.SARVAM_API_KEY;
        
        const fieldsString = fields.map(f => `- ${f.label} (${f.type})`).join("\\n");

        const response = await fetch('https://api.sarvam.ai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'api-subscription-key': apiKey
            },
            body: JSON.stringify({
                model: "sarvam-30b",
                messages: [
                    {
                        "role": "system",
                        "content": `You are an expert Indian government portal analyst.
                        Analyze the detected form fields and predict the 2-5 most likely required documents.
                        
                        Return ONLY a raw JSON object:
                        {
                          "required_docs": ["Aadhaar Card", "Income Certificate"],
                          "confidence": 0.9,
                          "reasoning": "Brief explanation here."
                        }`
                    },
                    {
                        "role": "user",
                        "content": `URL: ${url}\\nDomain: ${domain}\\nFields:\\n${fieldsString}`
                    }
                ],
                temperature: 0.1
            })
        });

        if (!response.ok) {
            const errData = await response.json();
            throw new Error(`Sarvam AI Error: ${JSON.stringify(errData)}`);
        }

        const data = await response.json();
        const assistantAnswer = data.choices[0].message.content;

        // Robust JSON extraction
        let cleanJson = assistantAnswer.replace(/```json|```/g, "").trim();
        const firstBrace = cleanJson.indexOf('{');
        const lastBrace = cleanJson.lastIndexOf('}');
        
        if (firstBrace !== -1 && lastBrace !== -1) {
            cleanJson = cleanJson.substring(firstBrace, lastBrace + 1);
            try {
                const parsedResponse = JSON.parse(cleanJson);
                return res.json(parsedResponse);
            } catch (e) {
               console.error("JSON Parse Error:", e);
            }
        }

        throw new Error("Invalid response format from AI");

    } catch (err) {
        console.error("Form Analysis Pipeline Failed:", err);
        res.status(500).json({ error: "Form Analysis Pipeline Failed: " + err.message });
    }
});

module.exports = router;
