const express = require("express");
const { GoogleGenAI } = require("@google/genai");

const router = express.Router();

router.post("/check-eligibility", async (req, res) => {
    console.log("🚀 ANTI-GRAVITY: ENTERED /api/check-eligibility");
    const { url, domain, pageContext } = req.body;

    if (!pageContext) {
        return res.status(400).json({ error: "No page context provided" });
    }

    if (!process.env.SARVAM_API_KEY) {
        return res.status(500).json({ error: "Sarvam API Key missing" });
    }

    try {
        console.log(`🔍 Checking eligibility context for ${domain} via Sarvam AI...`);
        const apiKey = process.env.SARVAM_API_KEY;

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
                        Analyze the provided page text from a website.
                        Determine if this text outlines eligibility criteria for a registration or application.
                        Extract ONLY the strict eligibility criteria (e.g., age, income, residence).
                        
                        Return ONLY a raw JSON object:
                        {
                          "isRegistration": true,
                          "criteria": ["Must be over 18 years old", "Must reside in state"]
                        }
                        
                        If it's NOT a registration page or has NO criteria, return:
                        {
                          "isRegistration": false,
                          "criteria": []
                        }`
                    },
                    {
                        "role": "user",
                        "content": `URL: ${url}\\nDomain: ${domain}\\n\\nPage Context Text:\\n${pageContext}`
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
        console.error("Eligibility Check Pipeline Failed:", err);
        res.status(500).json({ error: "Eligibility Pipeline Failed: " + err.message });
    }
});

module.exports = router;
