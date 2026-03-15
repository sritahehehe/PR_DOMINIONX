class EligibilityChecker {
    constructor() {
        this.apiUrl = "http://localhost:5002/api/check-eligibility";
        this.cache = {};
        this.init();
    }

    async init() {
        const storage = await chrome.storage.local.get('eligibility_cache');
        this.cache = storage.eligibility_cache || {};
        
        // Wait for DOM to stabilize
        setTimeout(() => this.scanContext(), 1500);
    }

    async scanContext() {
        const domain = window.location.hostname;
        const url = window.location.href;

        if (this.cache[url]) {
            console.log("🟢 AntiGravity [Isolated]: Found cached eligibility criteria for", url);
            this.showEligibilityPopup(this.cache[url]);
            return;
        }

        try {
            // Get text from headings, paragraphs, and lists to find criteria
            const elements = Array.from(document.querySelectorAll('h1, h2, h3, h4, p, li'));
            let text = elements.map(el => el.innerText.trim()).filter(t => t.length > 10).join('\n');
            
            // Limit text size
            if (text.length > 4000) text = text.substring(0, 4000);
            
            if (text.length < 50) return; // Not enough text to be a meaningful registration criteria page

            console.log("🤖 AntiGravity [Isolated]: Analyzing page context for eligibility criteria...");
            
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url, domain, pageContext: text })
            });

            if (!response.ok) throw new Error("Eligibility analysis failed");

            const result = await response.json();
            
            if (result.isRegistration && result.criteria && result.criteria.length > 0) {
                this.cache[url] = result;
                chrome.storage.local.set({ 'eligibility_cache': this.cache });
                this.showEligibilityPopup(result);
            }

        } catch (e) {
            console.warn("AntiGravity [Isolated] Eligibility check error:", e);
        }
    }

    showEligibilityPopup(result) {
        if (document.getElementById('antigravity-eligibility-popup')) return;

        const container = document.createElement('div');
        container.id = 'antigravity-eligibility-popup';
        
        // Distinct Premium Glassmorphism styling (different accent than requirement UI)
        container.style.cssText = `
            position: fixed;
            top: 24px;
            right: 24px;
            width: 320px;
            background: rgba(30, 30, 46, 0.85);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            color: #cdd6f4;
            border: 1px solid rgba(137, 180, 250, 0.4);
            border-radius: 16px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.1);
            z-index: 999998; /* Just below req popup if both appear */
            font-family: 'Inter', 'Segoe UI', Roboto, sans-serif;
            overflow: hidden;
            animation: slideDown 0.4s cubic-bezier(0.16, 1, 0.3, 1);
        `;

        const criteriaHtml = result.criteria.map(c => `
            <li style="margin-bottom: 8px; display: flex; align-items: flex-start; gap: 8px;">
                <span style="color: #89b4fa; font-size: 16px; margin-top: -2px;">•</span> 
                <span style="line-height: 1.4; font-size: 13px;">${c}</span>
            </li>
        `).join('');

        container.innerHTML = `
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
                @keyframes slideDown { from { transform: translateY(-40px) scale(0.95); opacity: 0; } to { transform: translateY(0) scale(1); opacity: 1; } }
                .elig-btn { cursor: pointer; border: none; padding: 10px 14px; border-radius: 8px; font-size: 12px; font-weight: 600; transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1); font-family: 'Inter', sans-serif; }
                .elig-btn-primary { background: linear-gradient(135deg, #89b4fa, #8caaee); color: #11111b; box-shadow: 0 4px 12px rgba(137, 180, 250, 0.3); }
                .elig-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(137, 180, 250, 0.4); }
            </style>
            
            <div style="background: linear-gradient(90deg, rgba(137, 180, 250, 0.15), rgba(140, 170, 238, 0.15)); padding: 14px 20px; border-bottom: 1px solid rgba(255,255,255,0.05); display: flex; justify-content: space-between; align-items: center;">
                <div style="display: flex; align-items: center; gap: 8px;">
                    <div style="width: 24px; height: 24px; border-radius: 6px; background: linear-gradient(135deg, #89b4fa, #8caaee); display: flex; align-items: center; justify-content: center; font-size: 12px;">⚖️</div>
                    <span style="font-weight: 600; font-size: 14px; color: #fff; letter-spacing: 0.3px;">Eligibility Setup</span>
                </div>
                <span id="elig-close" style="cursor: pointer; font-size: 18px; color: #a6adc8; width: 24px; height: 24px; display: flex; align-items: center; justify-content: center; border-radius: 50%; transition: background 0.2s;">&times;</span>
            </div>
            
            <div style="padding: 20px;">
                <div style="font-size: 12px; color: #bac2de; margin-bottom: 12px;">
                    You are applying for a monitored scheme. Ensure you meet these criteria:
                </div>
                
                <ul style="list-style: none; padding: 0; margin: 0 0 20px 0; color: #cdd6f4;">
                    ${criteriaHtml}
                </ul>
                
                <button id="elig-btn-ok" class="elig-btn elig-btn-primary" style="width: 100%;">I understand</button>
            </div>
        `;

        document.body.appendChild(container);

        const closeBtn = document.getElementById('elig-close');
        const okBtn = document.getElementById('elig-btn-ok');

        const closePopup = () => {
            container.style.animation = 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) reverse';
            container.style.opacity = '0';
            container.style.transform = 'translateY(-20px)';
            setTimeout(() => { container.remove(); }, 300);
        };

        if (closeBtn) closeBtn.onclick = closePopup;
        if (okBtn) okBtn.onclick = closePopup;
        
        if (closeBtn) {
            closeBtn.addEventListener('mouseenter', () => closeBtn.style.background = 'rgba(255,255,255,0.1)');
            closeBtn.addEventListener('mouseleave', () => closeBtn.style.background = 'transparent');
        }
    }
}

// Global instance
window.eligibilityChecker = new EligibilityChecker();
