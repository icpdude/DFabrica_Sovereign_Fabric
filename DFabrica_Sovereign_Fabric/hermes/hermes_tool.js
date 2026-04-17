// OBSERVER: ψ11411
// Node.js Hermes Plugin Wrapper
// Orchestrates GILC Bridge interactions for the Hermes Agent

const http = require('http');

const GILC_HOST = 'localhost';
const GILC_PORT = 8080;

/**
 * Makes an HTTP POST request to the GILC Bridge.
 * @param {string} statement - The invariant statement to propose.
 * @returns {Promise<object>} - The JSON response from the bridge.
 */
function callGILC(statement) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify({ statement: statement });
        
        const options = {
            hostname: GILC_HOST,
            port: GILC_PORT,
            path: '/propose_invariant',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload),
                'OBSERVER': 'ψ11411' // Identity Header
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                try {
                    const jsonResponse = JSON.parse(data);
                    resolve(jsonResponse);
                } catch (e) {
                    reject(new Error(`Failed to parse GILC response: ${e.message}`));
                }
            });
        });

        req.on('error', (e) => {
            reject(new Error(`GILC Bridge connection failed: ${e.message}`));
        });

        req.write(payload);
        req.end();
    });
}

/**
 * Hermes Skill Handler: Processes user prompts for formal verification.
 * @param {string} prompt - The input prompt from the user.
 * @returns {Promise<string>} - The response message for Hermes.
 */
async function onPrompt(prompt) {
    const keywords = ['prove', 'invariant', 'verify', 'theorem'];
    const lowerPrompt = prompt.toLowerCase();
    
    // Check if the prompt contains relevant keywords
    const hasKeyword = keywords.some(keyword => lowerPrompt.includes(keyword));
    
    if (!hasKeyword) {
        return null; // Not a GILC-related prompt
    }

    // Extract the statement (simplified extraction: assumes text after keyword or quotes)
    let statement = prompt;
    // Simple heuristic: If quotes exist, extract content between first pair of quotes
    const quoteMatch = prompt.match(/["']([^"']+)["']/);
    if (quoteMatch) {
        statement = quoteMatch[1];
    } else {
        // Fallback: Remove common trigger words to isolate the statement
        keywords.forEach(kw => {
            const regex = new RegExp(`\\b${kw}\\b`, 'gi');
            statement = statement.replace(regex, '');
        });
        statement = statement.trim();
    }

    if (!statement) {
        return "⚠️ No valid statement found to verify.";
    }

    try {
        const result = await callGILC(statement);

        // Handle INVALID status explicitly as a block
        if (result.status === 'INVALID') {
            return `❌ Constitutional Violation: ${result.reason || 'Logic Invalid'}. Execution blocked.`;
        }

        if (result.status === 'VERIFIED') {
            const invId = result.inv_id || 'UNKNOWN';
            // Simulate adding to Short Term Memory
            console.log(`[HERMES MEMORY] Added Invariant ${invId} to Short Term Memory.`);
            return `✅ Invariant [${invId}] Verified. Structural Rank increased.`;
        } 
        
        if (result.status === 'REJECTED') {
            const reason = result.reason || 'Constitutional Violation';
            return `❌ Constitutional Violation: ${reason}. Logic rejected.`;
        }

        return `⚠️ Unknown status received from GILC: ${result.status}`;

    } catch (error) {
        console.error(`[GILC ERROR] ${error.message}`);
        return `🚫 System Error: Unable to reach GILC Bridge. ${error.message}`;
    }
}

// Export for use in larger Hermes Agent framework
module.exports = {
    callGILC,
    onPrompt
};

// CLI Test Runner (if executed directly)
if (require.main === module) {
    const testPrompt = process.argv.slice(2).join(' ');
    if (testPrompt) {
        console.log(`Hermes Processing: "${testPrompt}"`);
        onPrompt(testPrompt).then(response => {
            if (response) {
                console.log("Hermes Reply:", response);
            } else {
                console.log("Hermes: (No action required)");
            }
        });
    } else {
        console.log("Usage: node hermes_tool.js <prompt>");
        console.log("Example: node hermes_tool.js 'Please prove that x + 0 = x'");
    }
}
