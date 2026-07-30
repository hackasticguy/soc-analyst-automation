const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Replace the mock webhook with empty string
code = code.replace(/app\.post\('\/mock-webhook'[\s\S]*?res\.json\(\{ success: true, message: 'Workflow started' \}\);\n  \}\);\n/g, "");

// Revert the callback endpoint
const newCallback = `  app.post('/api/threat-intel/callback', (req, res) => {
    const { 
      ticket_id, 
      incident_id,
      risk_score, 
      ai_summary, 
      findings, 
      remediation, 
      report_url, 
      discord_message_id,
      threat_intel_results
    } = req.body;
    
    // Validate
    if (!ticket_id || !incident_id) {
      return res.status(400).json({ success: false, error: 'Missing ticket_id or incident_id' });
    }

    const scan = threatIntelScansStore.find(s => s.id === ticket_id);
    if (!scan) {
      return res.status(404).json({ success: false, error: 'Scan not found' });
    }
    
    scan.status = 'COMPLETED';
    scan.completedAt = new Date().toISOString();
    scan.riskScore = risk_score;
    scan.aiSummary = ai_summary;
    scan.findings = findings || [];
    scan.remediation = remediation;
    scan.reportUrl = report_url;
    scan.discordMessageId = discord_message_id;
    scan.threatIntelResults = threat_intel_results;
    
    // Note: We might also want to append this to the incident timeline or artifacts directly
    
    res.json({ success: true, message: 'Callback received successfully' });
  });`;

code = code.replace(/app\.post\('\/api\/threat-intel\/callback'[\s\S]*?res\.json\(\{ success: true, message: 'Callback received successfully' \}\);\n  \}\);/g, newCallback);

fs.writeFileSync('server.ts', code);
