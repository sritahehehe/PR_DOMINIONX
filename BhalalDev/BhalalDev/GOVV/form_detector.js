class FormDetector {
    constructor() {
        this.cache = {};
        this.heuristicRules = [
            { pattern: /aadhaar|aadhar|uid/i, doc: "Aadhaar Card" },
            { pattern: /pan|permanent account number/i, doc: "PAN Card" },
            { pattern: /income|annual earnings/i, doc: "Income Certificate" },
            { pattern: /caste|category/i, doc: "Caste Certificate" },
            { pattern: /ration|bpl/i, doc: "Ration Card" },
            { pattern: /address|residence|domicile/i, doc: "Residence Certificate" },
            { pattern: /voter|epic/i, doc: "Voter ID" },
            { pattern: /birth|dob|born/i, doc: "Birth Certificate" },
            { pattern: /photo|passport size/i, doc: "Photograph" },
            { pattern: /signature|sign/i, doc: "Signature Scan" }
        ];
        
        this.init();
    }

    async init() {
        // Load cache from storage
        const storage = await chrome.storage.local.get('form_requirement_cache');
        this.cache = storage.form_requirement_cache || {};

        // Run detection
        setTimeout(() => this.scanPage(), 1000); // Wait for page load
    }

    async scanPage() {
        const domain = window.location.hostname;
        const url = window.location.href;

        // Check Cache first
        if (this.cache[domain]) {
            console.log("🟢 AntiGravity: Found cached form requirements for", domain);
            this.showPopup(this.cache[domain]);
            return;
        }

        console.log("🔍 AntiGravity: Scanning page for form fields...");
        const fields = this.extractMetadata();
        
        if (fields.length === 0) {
            console.log("⚪ AntiGravity: No form fields detected.");
            return;
        }

        // Apply Local Heuristics
        const localDocs = this.applyHeuristics(fields);
        
        if (localDocs.length >= 2) {
            const result = {
                required_docs: localDocs,
                confidence: 0.85,
                reasoning: "Local heuristics detected multiple matching field types."
            };
            this.cacheResult(domain, result);
            this.showPopup(result);
        } else {
            // Low confidence, ask AI
            console.log("🤖 AntiGravity: Requesting AI Form Analysis...");
            this.requestAIAnalysis(url, domain, fields);
        }
    }

    extractMetadata() {
        const fieldData = [];
        const inputs = document.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            // Find associated label
            let label = "";
            if (input.id) {
                const labelEl = document.querySelector(`label[for="${input.id}"]`);
                if (labelEl) label = labelEl.innerText.trim();
            }
            
            if (!label) {
                // Try to find closest label text
                label = input.placeholder || input.getAttribute('aria-label') || input.title || "";
            }

            if (label && label.length > 2) {
                fieldData.push({
                    label: label,
                    type: input.type || input.tagName.toLowerCase()
                });
            }
        });

        // Filter out duplicates and very short labels
        return fieldData.filter((v, i, a) => a.findIndex(t => t.label === v.label) === i).slice(0, 20);
    }

    applyHeuristics(fields) {
        const detected = new Set();
        fields.forEach(f => {
            this.heuristicRules.forEach(rule => {
                if (rule.pattern.test(f.label)) {
                    detected.add(rule.doc);
                }
            });
        });
        return Array.from(detected);
    }

    async requestAIAnalysis(url, domain, fields) {
        try {
            const response = await fetch('http://98.92.237.160:5000/api/analyze-form', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, domain, fields })
            });

            if (!response.ok) throw new Error("AI analysis failed");

            const result = await response.json();
            this.cacheResult(domain, result);
            this.showPopup(result);
        } catch (err) {
            console.error("🔴 AntiGravity Error:", err);
        }
    }

    cacheResult(domain, result) {
        this.cache[domain] = result;
        chrome.storage.local.set({ 'form_requirement_cache': this.cache });
    }

    showPopup(result) {
        if (window.FormRequirementUI) {
            window.FormRequirementUI.render(result);
        } else {
            console.error("🔴 AntiGravity: FormRequirementUI not loaded.");
        }
    }
}

// Global instance
window.formDetector = new FormDetector();
