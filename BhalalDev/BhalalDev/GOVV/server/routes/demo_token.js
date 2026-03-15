const express = require("express");
const router = express.Router();

// In-memory store for tokens
// Structure: { "123456": { user: "vip_demo", expires: timestamp, used: false } }
const tokens = {};

// Hardcoded Demo Account
const demoUser = {
  name: "Vip",
  dob: "04-06-2006",
  masked_pan: "JJPxxx4866R",
  documents: [
    "Aadhaar",
    "Income Certificate",
    "Bank Passbook"
  ]
};

// Generate Token Endpoint (Utility for testing)
router.get("/generate-token", (req, res) => {
    // Generate 6-digit random token
    const token = Math.floor(100000 + Math.random() * 900000).toString();
    
    // Valid for 60 minutes
    const expires = Date.now() + 60 * 60 * 1000;
    
    tokens[token] = {
        user: "vip_demo",
        created: Date.now(),
        expires: expires,
        used: false
    };
    
    console.log(`[DEMO MODE] Generated DigiLocker Token: ${token}`);
    
    return res.json({
        status: "success",
        token: token,
        valid_for: "60 minutes",
        mode: "developer-demo"
    });
});

// Verify Token Endpoint
router.post("/verify-token", (req, res) => {
    const { token } = req.body;
    
    console.log(`[DEMO MODE] Verifying Token: ${token}`);
    
    if (!token) {
        return res.json({ status: "invalid" });
    }
    
    const tokenData = tokens[token];
    
    if (!tokenData) {
        return res.json({ status: "invalid" });
    }
    
    if (Date.now() > tokenData.expires) {
        return res.json({ status: "expired" });
    }
    
    /* 
    if (tokenData.used) {
        return res.json({ status: "used" });
    }
    */
    
    // Verification successful
    // tokenData.used = true; // Disabled for demo persistence
    
    return res.json({
        status: "valid",
        user: demoUser
    });
});

module.exports = router;
