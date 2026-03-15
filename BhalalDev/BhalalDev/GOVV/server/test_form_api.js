const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

async function testFormAnalysis() {
    const payload = {
        url: "https://cgstate.gov.in/income-certificate",
        domain: "cgstate.gov.in",
        fields: [
            { label: "Aadhaar Number", type: "text" },
            { label: "Annual Income", type: "text" },
            { label: "Upload Photo", type: "file" }
        ]
    };

    try {
        const response = await fetch('http://98.92.237.160:5000/api/analyze-form', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log("Response:", JSON.stringify(data, null, 2));
    } catch (err) {
        console.error("Test Failed:", err);
    }
}

testFormAnalysis();
