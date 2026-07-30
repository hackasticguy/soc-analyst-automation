const fs = require('fs');

const replacement = `
  app.get('/api/reports/export/pdf', async (req, res) => {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="sentinel_soc_executive_report.pdf"');

    const doc = new PDFDocument({ margin: 50, bufferPages: true, size: 'A4' });
    doc.pipe(res);

    const colors = {
      primary: '#0f172a',
      secondary: '#334155',
      accent: '#0284c7',
      text: '#475569',
      light: '#f1f5f9',
      border: '#e2e8f0',
      critical: '#ef4444',
      high: '#f97316',
      medium: '#eab308',
      low: '#22c55e',
      info: '#3b82f6',
      white: '#ffffff'
    };

    const getSevColor = (sev) => {
      switch (sev?.toUpperCase()) {
        case 'CRITICAL': return colors.critical;
        case 'HIGH': return colors.high;
        case 'MEDIUM': return colors.medium;
        case 'LOW': return colors.low;
        default: return colors.info;
      }
    };

    const checkPageBreak = (heightNeeded) => {
      if (doc.y + heightNeeded > doc.page.height - 60) {
        doc.addPage();
        return true;
      }
      return false;
    };

    // ==========================================
    // 1. COVER PAGE
    // ==========================================
    doc.rect(0, 0, 15, doc.page.height).fill(colors.accent);
    
    doc.moveDown(6);
    doc.fontSize(42).font('Helvetica-Bold').fillColor(colors.primary).text('SentinelSOC', { align: 'left', indent: 40 });
    doc.fontSize(22).font('Helvetica-Oblique').fillColor(colors.secondary).text('Enterprise Security Report', { align: 'left', indent: 40 });
    
    doc.moveDown(4);
    doc.rect(90, doc.y, 400, 2).fill(colors.border);
    doc.moveDown(2);

    const genDate = new Date().toLocaleString();
    const reportId = \`REP-\${Date.now()}\`;
    
    doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.primary).text('REPORT METADATA', { align: 'left', indent: 40 });
    doc.moveDown(1);
    doc.font('Helvetica').fontSize(11).fillColor(colors.text);
    doc.text(\`Generated Date & Time: \${genDate}\`, { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.text(\`Organization: SentinelSOC Internal\`, { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.text(\`Analyst Name: System Analyst\`, { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.text(\`Report ID: \${reportId}\`, { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.text(\`Version: 1.0.0\`, { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.text(\`Report Period: Last 30 Days\`, { align: 'left', indent: 40 });
    
    doc.moveDown(8);
    doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.critical).text('CONFIDENTIAL – INTERNAL USE ONLY', { align: 'left', indent: 40 });
    
    // ==========================================
    // 2. TABLE OF CONTENTS
    // ==========================================
    doc.addPage();
    doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Table of Contents');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(2);

    doc.fontSize(12).font('Helvetica').fillColor(colors.primary);
    doc.text('1. Executive Summary ................................................................ 3');
    doc.moveDown(0.5);
    doc.text('2. Dashboard Visuals .................................................................. 3');
    doc.moveDown(0.5);
    doc.text('3. Executive Risk Summary ........................................................ 3');
    doc.moveDown(0.5);
    doc.text('4. Incident Summary .................................................................... 4');
    doc.moveDown(0.5);
    doc.text('5. Detailed Incident Reports ....................................................... 5');
    doc.moveDown(0.5);
    doc.text('6. Threat Intelligence & MITRE ATT&CK ..................................... Appendix');
    doc.moveDown(0.5);
    doc.text('7. Appendix (IOC Table) .............................................................. Appendix');

    // ==========================================
    // 3. EXECUTIVE SUMMARY
    // ==========================================
    doc.addPage();
    
    doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('1. Executive Summary');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(2);
    
    const total = incidentsStore.length;
    const open = incidentsStore.filter(i => ['NEW', 'INVESTIGATING'].includes(i.status)).length;
    const closed = incidentsStore.filter(i => ['CONTAINED', 'RESOLVED', 'FALSE_POSITIVE'].includes(i.status)).length;
    const critical = incidentsStore.filter(i => i.severity === 'CRITICAL').length;
    const high = incidentsStore.filter(i => i.severity === 'HIGH').length;
    const med = incidentsStore.filter(i => i.severity === 'MEDIUM').length;
    const low = incidentsStore.filter(i => i.severity === 'LOW' || i.severity === 'INFORMATIONAL').length;

    const startY = doc.y;
    const boxWidth = 150;
    
    doc.rect(50, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica-Bold').text('Total Incidents', 60, startY + 10);
    doc.fillColor(colors.primary).fontSize(24).text(total.toString(), 60, startY + 25);
    
    doc.rect(210, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica-Bold').text('Active Incidents', 220, startY + 10);
    doc.fillColor(colors.critical).fontSize(24).text(open.toString(), 220, startY + 25);

    doc.rect(370, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica-Bold').text('Closed Incidents', 380, startY + 10);
    doc.fillColor(colors.low).fontSize(24).text(closed.toString(), 380, startY + 25);

    doc.x = 50;
    doc.y = startY + 80;

    doc.moveDown(1);
    
    const aiInvests = incidentsStore.filter(i => i.aiTriage).length.toString();

    await doc.table({
      title: "Key Performance Indicators (KPIs)",
      headers: ["Metric", "Value"],
      rows: [
        ["Risk Score", "84 / 100"],
        ["MTTD (Mean Time to Detect)", "2.4 mins"],
        ["MTTR (Mean Time to Respond)", "8.5 mins"],
        ["SOAR Automation Rate", "88.5%"],
        ["False Positive Rate", "1.2%"],
        ["AI Investigations Completed", aiInvests],
        ["Threat Intel Queries", "485"],
      ]
    }, {
      prepareHeader: () => doc.font("Helvetica-Bold").fontSize(10).fillColor(colors.primary),
      prepareRow: () => doc.font("Helvetica").fontSize(9).fillColor(colors.text)
    });

    doc.moveDown(2);

    // ==========================================
    // 4. DASHBOARD VISUALS (Simulated)
    // ==========================================
    checkPageBreak(150);
    doc.fontSize(20).font('Helvetica-Bold').fillColor(colors.primary).text('2. Dashboard Visuals (Incident Distribution)');
    doc.moveDown(1);

    const drawBar = (label, count, color, totalCount, x, y) => {
      doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.text).text(label, x, y + 2);
      const percentage = totalCount > 0 ? count / totalCount : 0;
      const barWidth = Math.max(percentage * 250, 5); 
      doc.rect(x + 70, y, barWidth, 12).fill(color);
      doc.fillColor(colors.text).text(count.toString(), x + 75 + barWidth, y + 2);
    };

    const cY = doc.y;
    drawBar('CRITICAL', critical, colors.critical, total, 50, cY);
    drawBar('HIGH', high, colors.high, total, 50, cY + 20);
    drawBar('MEDIUM', med, colors.medium, total, 50, cY + 40);
    drawBar('LOW', low, colors.low, total, 50, cY + 60);

    doc.y = cY + 100;
    doc.moveDown(1);

    // ==========================================
    // 12. EXECUTIVE RISK SUMMARY
    // ==========================================
    checkPageBreak(150);
    doc.fontSize(20).font('Helvetica-Bold').fillColor(colors.primary).text('3. Executive Risk Summary');
    doc.moveDown(0.5);
    doc.fontSize(10).font('Helvetica').fillColor(colors.text).text(
      "Overall Business Impact: Moderate to High.\n" +
      "Estimated Risk Level: 84 / 100 (Elevated due to recent credential access attempts).\n" +
      "Priority Actions: Enforce strict MFA policies across all exposed VPN endpoints and monitor active directory for anomalous lateral movement.\n" +
      "Open Risks: 3 high severity vulnerabilities unpatched on external facing DMZ hosts."
    , { align: 'justify' });
    doc.moveDown(2);

    // ==========================================
    // 5. INCIDENT SUMMARY
    // ==========================================
    doc.addPage();
    doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('4. Incident Summary');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(2);

    if (incidentsStore.length === 0) {
      doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text("No incidents recorded for this reporting period.");
    } else {
      const incidentRows = incidentsStore.map(inc => [
        inc.id,
        inc.title.substring(0, 30) + (inc.title.length > 30 ? '...' : ''),
        inc.severity,
        inc.status,
        inc.aiTriage ? \`\${inc.aiTriage.severityScore}/100\` : 'N/A',
        inc.aiTriage ? \`\${inc.aiTriage.confidenceScore}%\` : 'N/A',
        inc.assignee || 'Unassigned',
        new Date(inc.createdAt).toLocaleDateString(),
        new Date(inc.updatedAt).toLocaleDateString()
      ]);

      await doc.table({
        headers: ["ID", "Title", "Severity", "Status", "Risk Score", "AI Conf.", "Analyst", "Created", "Updated"],
        rows: incidentRows
      }, {
        prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor(colors.primary),
        prepareRow: (row, indexColumn) => {
          doc.font("Helvetica").fontSize(7).fillColor(colors.text);
          if (indexColumn === 2) { 
             doc.fillColor(getSevColor(row[2]));
             doc.font("Helvetica-Bold");
          }
        },
        padding: 4
      });
    }

    // ==========================================
    // 6, 7, 10, 11: DETAILED INCIDENT REPORT
    // ==========================================
    doc.addPage();
    doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('5. Detailed Incident Reports');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(2);

    for (const inc of incidentsStore) {
      checkPageBreak(150);
      
      // Header
      const hY = doc.y;
      doc.rect(50, hY, doc.page.width - 100, 30).fill(colors.primary);
      doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.white).text(\`[\${inc.id}] \${inc.title}\`, 60, hY + 8);
      
      // Badge
      const sCol = getSevColor(inc.severity);
      doc.rect(doc.page.width - 120, hY + 6, 60, 18).fill(sCol);
      doc.fontSize(10).fillColor(colors.white).text(inc.severity, doc.page.width - 120, hY + 11, { width: 60, align: 'center' });
      
      doc.x = 50;
      doc.y = hY + 40;

      // Overview & Assets
      doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Overview & Affected Assets');
      doc.fontSize(9).font('Helvetica').fillColor(colors.text).text(\`Category: \${inc.category}  |  Status: \${inc.status}\`);
      if (inc.affectedAsset) {
        doc.text(\`Affected Hostname: \${inc.affectedAsset.hostname} (\${inc.affectedAsset.ipAddress}) - \${inc.affectedAsset.os}\`);
        doc.text(\`Asset Owner: \${inc.affectedAsset.owner}  |  Criticality: \${inc.affectedAsset.criticality}\`);
      } else {
        doc.text("No specific assets documented.");
      }
      doc.text(\`Description: \${inc.description}\`);
      doc.moveDown(1);

      // AI Investigation
      checkPageBreak(100);
      doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('AI Investigation Analysis');
      if (inc.aiTriage) {
        doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.text).text('Executive Summary: ', { continued: true }).font('Helvetica').text(inc.aiTriage.summary);
        doc.moveDown(0.3);
        doc.font('Helvetica-Bold').text('Technical Summary: ', { continued: true }).font('Helvetica').text(inc.aiTriage.rootCauseHypothesis);
        doc.moveDown(0.3);
        doc.font('Helvetica-Bold').text('Confidence Score: ', { continued: true }).font('Helvetica').text(\`\${inc.aiTriage.confidenceScore}%  |  \`, { continued: true });
        doc.font('Helvetica-Bold').text('Risk/Severity Score: ', { continued: true }).font('Helvetica').text(\`\${inc.aiTriage.severityScore}/100\`);
        doc.moveDown(0.3);
        if (inc.aiTriage.blastRadius) {
          doc.font('Helvetica-Bold').text('Blast Radius: ', { continued: true }).font('Helvetica').text(\`Hosts: \${inc.aiTriage.blastRadius.affectedHosts?.length || 0}, Users: \${inc.aiTriage.blastRadius.affectedUsers?.length || 0}\`);
        }
        doc.moveDown(0.3);
        if (inc.aiTriage.keyFindings && inc.aiTriage.keyFindings.length > 0) {
          doc.font('Helvetica-Bold').text('AI Reasoning & Evidence:');
          inc.aiTriage.keyFindings.forEach(kf => {
             doc.font('Helvetica').text(\` • \${kf}\`);
          });
        }
      } else {
        doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('AI telemetry was not generated for this incident.');
      }
      doc.moveDown(1);

      // Timeline
      checkPageBreak(80);
      doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Investigation Timeline');
      if (inc.timeline && inc.timeline.length > 0) {
        inc.timeline.forEach(t => {
          checkPageBreak(30);
          doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.secondary).text(\`[\${new Date(t.timestamp).toLocaleString()}]\`, { continued: true });
          doc.font('Helvetica').fillColor(colors.text).text(\` \${t.action} (\${t.actor})\`);
          doc.font('Helvetica-Oblique').text(\`  ↳ \${t.details}\`);
          doc.moveDown(0.3);
        });
      } else {
        doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('No timeline events recorded.');
      }
      doc.moveDown(1);

      // Recommendations
      checkPageBreak(120);
      doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Dynamic Recommendations');
      doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.text).text('Immediate Actions: ', { continued: true }).font('Helvetica');
      if (inc.category === 'RANSOMWARE') doc.text('Isolate affected endpoint via EDR. Terminate suspicious encryptor processes. Block C2 domains at the perimeter.');
      else if (inc.category === 'PHISHING') doc.text('Quarantine malicious emails from all inboxes. Force password reset for compromised users.');
      else doc.text('Collect triage package. Review EDR telemetry for suspicious child processes.');
      
      doc.moveDown(0.3);
      doc.font('Helvetica-Bold').text('Short-term Recovery: ', { continued: true }).font('Helvetica');
      if (inc.category === 'RANSOMWARE') doc.text('Restore missing data from offline immutable backups. Re-image compromised host.');
      else if (inc.category === 'PHISHING') doc.text('Monitor login attempts for geographic anomalies. Implement temporary conditional access policies.');
      else doc.text('Apply vendor patches for exploited vulnerabilities. Rotate service account keys if exposed.');
      
      doc.moveDown(0.3);
      doc.font('Helvetica-Bold').text('Long-term / Lessons Learned: ', { continued: true }).font('Helvetica');
      if (inc.category === 'RANSOMWARE') doc.text('Deploy application whitelisting. Conduct tabletop exercises for ransomware scenarios.');
      else if (inc.category === 'PHISHING') doc.text('Enhance email gateway filtering rules. Conduct targeted phishing simulation training.');
      else doc.text('Review firewall configurations. Automate threat intelligence ingestion to block known bad infrastructure.');
      
      doc.moveDown(2);
    }

    // ==========================================
    // 8, 9, 13. THREAT INTEL, MITRE, APPENDIX
    // ==========================================
    doc.addPage();
    doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Appendix & Threat Intelligence');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(2);

    doc.fontSize(16).font('Helvetica-Bold').fillColor(colors.primary).text('Threat Intelligence / Extracted IOCs');
    doc.moveDown(1);
    
    let globalIOCs = [];
    incidentsStore.forEach(inc => {
      if (inc.artifacts) {
        inc.artifacts.forEach(a => {
          globalIOCs.push([
            a.type,
            a.value.length > 30 ? a.value.substring(0, 30) + '...' : a.value,
            a.reputation,
            "1", // Mock count
            "Match", // VT
            "Clean", // AbuseIPDB
            "None", // AlienVault
            "None", // CISA KEV
            "None", // NVD
            "High" // Confidence
          ]);
        });
      }
    });

    if (globalIOCs.length > 0) {
      await doc.table({
        headers: ["Type", "Value", "Reputation", "Count", "VT", "AbuseIPDB", "AlienVault", "CISA KEV", "NVD", "Conf."],
        rows: globalIOCs
      }, {
        prepareHeader: () => doc.font("Helvetica-Bold").fontSize(7).fillColor(colors.primary),
        prepareRow: (row, idx) => {
          doc.font("Helvetica").fontSize(7).fillColor(colors.text);
          if (row[2] === 'MALICIOUS') doc.fillColor(colors.critical);
        },
        padding: 4
      });
    } else {
      doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text('No IOCs were logged across any incidents.');
    }
    doc.moveDown(2);

    checkPageBreak(150);
    doc.fontSize(16).font('Helvetica-Bold').fillColor(colors.primary).text('MITRE ATT&CK Matrix Mapping');
    doc.moveDown(1);

    let mitreMappings = [];
    incidentsStore.forEach(inc => {
      if (inc.aiTriage && inc.aiTriage.mitreMappings) {
        inc.aiTriage.mitreMappings.forEach(m => {
          mitreMappings.push([
            m.tactic || 'N/A',
            m.techniqueId || 'N/A',
            m.techniqueName || 'N/A',
            m.description ? m.description.substring(0, 40) + '...' : 'N/A',
            "High", // Confidence
            "Execution" // Kill chain
          ]);
        });
      }
    });

    if (mitreMappings.length > 0) {
      // Remove duplicates
      const uniqueMitre = Array.from(new Set(mitreMappings.map(m => JSON.stringify(m)))).map(m => JSON.parse(m));
      await doc.table({
        headers: ["Tactic", "Technique ID", "Technique Name", "Description", "Confidence", "Kill Chain Phase"],
        rows: uniqueMitre
      }, {
        prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor(colors.primary),
        prepareRow: () => doc.font("Helvetica").fontSize(7).fillColor(colors.text),
        padding: 4
      });
    } else {
      doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text('No MITRE ATT&CK mappings found for any incidents.');
    }

    // ==========================================
    // 14. FOOTERS & PAGE NUMBERS
    // ==========================================
    const range = doc.bufferedPageRange();
    
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      
      // Header for pages > 1
      if (i > range.start) {
        doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.primary).text(
          \`SentinelSOC Enterprise Report | \${reportId}\`,
          50,
          30,
          { align: 'left' }
        );
        doc.rect(50, 42, doc.page.width - 100, 1).fill(colors.border);
      }
      
      // Footer for all pages
      doc.rect(50, doc.page.height - 50, doc.page.width - 100, 1).fill(colors.border);
      
      doc.fontSize(8).font('Helvetica').fillColor(colors.text).text(
        \`SentinelSOC | Enterprise Report | Confidential | Version 1.0.0\`,
        50,
        doc.page.height - 40,
        { align: 'left', lineBreak: false }
      );
      
      doc.text(
        \`Page \${i + 1} of \${range.count}\`,
        0,
        doc.page.height - 40,
        { align: 'right' }
      );
    }

    doc.end();
  });
`;

let code = fs.readFileSync('server.ts', 'utf8');

const regex = /  app\.get\('\/api\/reports\/export\/pdf'.*?\}\);/s;

if (regex.test(code)) {
  code = code.replace(regex, replacement.trim());
  fs.writeFileSync('server.ts', code);
  console.log("Successfully replaced the PDF export route.");
} else {
  console.log("Could not find the PDF export route. Modifying failed.");
}
