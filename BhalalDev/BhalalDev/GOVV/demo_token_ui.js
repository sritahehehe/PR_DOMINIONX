/* 
  Developer Mode / Demo Mode
  Virtual DigiLocker Token Integration
*/

class DemoTokenUI {
    constructor() {
        this.apiUrl = "http://localhost:5002/api/demo/verify-token";
        this.init();
    }

    init() {
        if (document.readyState === 'complete' || document.readyState === 'interactive') {
            this.setupListeners();
        } else {
            document.addEventListener('DOMContentLoaded', () => this.setupListeners());
        }
        
        // Also periodically check if the assistant panel was injected later
        setInterval(() => this.setupPanelListeners(), 2000);
    }

    setupListeners() {
        this.injectPopupUI();
        this.setupPanelListeners();
    }

    injectPopupUI() {
        // This is for the Extension Popup (popup.html)
        const container = document.querySelector('.popup-container');
        if (!container || document.getElementById('demo-digilocker-popup-section')) return;

        const demoSection = document.createElement('div');
        demoSection.id = 'demo-digilocker-popup-section';
        demoSection.className = 'demo-section';
        demoSection.style.cssText = `
            margin-top: 20px;
            padding: 16px;
            background: rgba(127, 13, 242, 0.1);
            border: 1px dashed rgba(127, 13, 242, 0.4);
            border-radius: 12px;
        `;

        demoSection.innerHTML = `
            <div style="font-size: 11px; text-transform: uppercase; color: #a6adc8; margin-bottom: 12px; font-weight: 700; letter-spacing: 1px; display: flex; align-items: center; justify-content: space-between;">
                <span>⚙️ Developer Demo Mode</span>
                <span class="demo-badge" style="background: rgba(245, 158, 11, 0.2); color: #f59e0b; padding: 2px 6px; border-radius: 4px; font-size: 9px; border: 1px solid rgba(245, 158, 11, 0.3);">DEMO</span>
            </div>
            <div style="font-size: 13px; color: #f8fafc; margin-bottom: 8px; font-weight: 600;">Demo DigiLocker Token</div>
            <div style="display: flex; gap: 8px; margin-bottom: 12px;">
                <input type="text" id="demo-token-input-popup" placeholder="e.g. 483291" style="flex: 1; background: rgba(0,0,0,0.3); border: 1px solid rgba(255,255,255,0.1); color: #f8fafc; padding: 8px 12px; border-radius: 6px; font-size: 14px; font-family: monospace; text-align: center; letter-spacing: 2px;" maxlength="6" />
                <button id="btn-demo-verify-popup" class="btn-metaland-primary" style="padding: 8px 12px; font-size: 12px;">Fetch Citizen Data</button>
            </div>
            <div id="demo-result-container-popup" style="display: none; background: rgba(0,0,0,0.4); padding: 12px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.05); font-size: 12px; line-height: 1.5;"></div>
        `;

        container.appendChild(demoSection);
        document.getElementById('btn-demo-verify-popup').addEventListener('click', () => this.verifyToken('popup'));
    }

    setupPanelListeners() {
        // This is for the Injected Assistant Panel (ui_panel_v3.js)
        const btn = document.getElementById('btn-demo-verify-panel');
        if (btn && !btn.hasAttribute('data-demo-listener')) {
            btn.setAttribute('data-demo-listener', 'true');
            btn.addEventListener('click', () => this.verifyToken('panel'));
            console.log("🟢 [DEMO MODE] DigiLocker listeners attached to Assistant Panel");
        }
    }

    async verifyToken(source) {
        const suffix = source === 'popup' ? '-popup' : '-panel';
        const tokenInput = document.getElementById(`demo-token-input${suffix}`);
        const resultContainer = document.getElementById(`demo-result-container${suffix}`);
        
        if (!tokenInput || !resultContainer) return;
        
        const token = tokenInput.value.trim();
        if (!token) return;

        resultContainer.style.display = 'block';
        resultContainer.innerHTML = '<span style="color: #94a3b8;">Verifying token...</span>';

        try {
            const response = await fetch(this.apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ token })
            });

            if (!response.ok) throw new Error("Network error");
            const data = await response.json();

            if (data.status === 'valid' && data.user) {
                const docsHtml = data.user.documents.map(d => `<div style="color: #10b981;">✓ ${d}</div>`).join('');
                
                resultContainer.innerHTML = `
                    <div style="color: #10b981; font-weight: 700; font-size: 14px; margin-bottom: 12px; border-bottom: 1px solid rgba(16, 185, 129, 0.2); padding-bottom: 8px;">
                        Citizen Verified ✓
                    </div>
                    <div style="color: #e2e8f0; margin-bottom: 4px;"><strong>Name:</strong> ${data.user.name}</div>
                    <div style="color: #e2e8f0; margin-bottom: 4px;"><strong>DOB:</strong> ${data.user.dob}</div>
                    <div style="color: #e2e8f0; margin-bottom: 12px;"><strong>PAN:</strong> <span style="font-family: monospace;">${data.user.masked_pan}</span></div>
                    
                    <div style="color: #94a3b8; margin-bottom: 4px; font-weight: 600;">Documents Available:</div>
                    ${docsHtml}
                `;
                resultContainer.style.borderColor = "rgba(16, 185, 129, 0.4)";
                
            } else if (data.status === 'used') {
                resultContainer.innerHTML = '<span style="color: #f59e0b;">⚠ Token has already been used.</span>';
                resultContainer.style.borderColor = "rgba(245, 158, 11, 0.4)";
            } else if (data.status === 'expired') {
                resultContainer.innerHTML = '<span style="color: #ef4444;">❌ Token expired.</span>';
                resultContainer.style.borderColor = "rgba(239, 68, 68, 0.4)";
            } else {
                resultContainer.innerHTML = '<span style="color: #ef4444;">❌ Invalid token.</span>';
                resultContainer.style.borderColor = "rgba(239, 68, 68, 0.4)";
            }

        } catch (e) {
            resultContainer.innerHTML = '<span style="color: #ef4444;">❌ Verification failed (Server offline).</span>';
            resultContainer.style.borderColor = "rgba(239, 68, 68, 0.4)";
        }
    }
}

// Initialize
new DemoTokenUI();
