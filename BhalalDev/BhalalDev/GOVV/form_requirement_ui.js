class FormRequirementUI {
    constructor() {
        this.container = null;
    }

    render(result) {
        if (document.getElementById('antigravity-req-popup')) return;

        this.container = document.createElement('div');
        this.container.id = 'antigravity-req-popup';
        this.container.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 280px;
            background: #1e1e2e;
            color: #cdd6f4;
            border: 1px solid #cba6f7;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.5);
            z-index: 999999;
            font-family: 'Segoe UI', Roboto, sans-serif;
            overflow: hidden;
            animation: slideUp 0.3s ease-out;
        `;

        const docsHtml = result.required_docs.map(doc => `
            <li style="margin-bottom: 5px; display: flex; align-items: center; gap: 8px;">
                <span style="color: #a6e3a1;">✔</span> ${doc}
            </li>
        `).join('');

        this.container.innerHTML = `
            <style>
                @keyframes slideUp { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
                .req-btn { cursor: pointer; border: none; padding: 8px 12px; border-radius: 6px; font-size: 11px; font-weight: 600; transition: all 0.2s; }
                .req-btn-ok { background: #a6e3a1; color: #11111b; }
                .req-btn-ask { background: #89b4fa; color: #11111b; }
                .req-btn-details { background: #45475a; color: #cdd6f4; }
                .req-btn:hover { filter: brightness(1.1); transform: translateY(-1px); }
            </style>
            <div style="background: #cba6f7; color: #11111b; padding: 10px 15px; font-weight: bold; display: flex; justify-content: space-between; align-items: center;">
                <span>📋 Document Check</span>
                <span id="req-close" style="cursor: pointer; font-size: 18px;">&times;</span>
            </div>
            <div style="padding: 15px;">
                <div style="font-size: 12px; margin-bottom: 10px; color: #89dceb;">This form likely requires:</div>
                <ul style="list-style: none; padding: 0; margin: 0; font-size: 13px; font-weight: 500;">
                    ${docsHtml}
                </ul>
                <div style="margin-top: 15px; font-size: 10px; color: #6c7086; display: flex; justify-content: space-between;">
                    <span>Confidence: ${Math.round(result.confidence * 100)}%</span>
                </div>
                <div id="req-details-text" style="display: none; margin-top: 10px; font-size: 11px; padding: 8px; background: #313244; border-radius: 4px; color: #bac2de; border-left: 2px solid #89b4fa;">
                    ${result.reasoning}
                </div>
                <div style="margin-top: 15px; display: flex; gap: 8px;">
                    <button id="req-btn-ok" class="req-btn req-btn-ok">OK</button>
                    <button id="req-btn-ask" class="req-btn req-btn-ask">Ask Citizen</button>
                    <button id="req-btn-details" class="req-btn req-btn-details">Details</button>
                </div>
            </div>
        `;

        document.body.appendChild(this.container);

        // Listeners
        document.getElementById('req-close').onclick = () => this.destroy();
        document.getElementById('req-btn-ok').onclick = () => this.destroy();
        
        document.getElementById('req-btn-details').onclick = () => {
            const el = document.getElementById('req-details-text');
            el.style.display = el.style.display === 'none' ? 'block' : 'none';
        };

        document.getElementById('req-btn-ask').onclick = () => {
            const msg = `Dear Citizen, for this application, please ensure you have your: ${result.required_docs.join(', ')}.`;
            alert(msg);
        };
    }

    destroy() {
        if (this.container) {
            this.container.style.animation = 'slideUp 0.3s ease-in reverse';
            setTimeout(() => {
                this.container.remove();
                this.container = null;
            }, 300);
        }
    }
}

// Global instance
window.FormRequirementUI = new FormRequirementUI();
