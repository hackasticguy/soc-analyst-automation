const fs = require('fs');

const exportPdfRoute = `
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
      info: '#3b82f6'
    };

    const getSeverityColor = (sev) => {
      switch (sev?.toUpperCase()) {
        case 'CRITICAL': return colors.critical;
        case 'HIGH': return colors.high;
        case 'MEDIUM': return colors.medium;
        case 'LOW': return colors.low;
        default: return colors.info;
      }
    };

    const checkPageBreak = (heightNeeded) => {
      if (doc.y + heightNeeded > doc.page.height - doc.page.margins.bottom) {
        doc.addPage();
        return true;
      }
      return false;
    };

    // --- Cover Page ---
    // Accent bar
    doc.rect(0, 0, 15, doc.page.height).fill(colors.accent);
    
    doc.moveDown(5);
    doc.fontSize(36).font('Helvetica-Bold').fillColor(colors.primary).text('SentinelSOC', { align: 'left', indent: 40 });
    doc.fontSize(20).font('Helvetica-Oblique').fillColor(colors.secondary).text('Enterprise Security Report', { align: 'left', indent: 40 });
    
    doc.moveDown(4);
    doc.rect(90, doc.y, 400, 2).fill(colors.border);
    doc.moveDown(2);

    const genDate = new Date().toLocaleString();
    const reportId = \`REP-\${Date.now()}\`;
    const analystName = sessionUser?.full_name || 'System Analyst';
    
    doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.primary).text('REPORT DETAILS', { align: 'left', indent: 40 });
    doc.moveDown(0.5);
    doc.font('Helvetica').fillColor(colors.text);
    doc.text(\`Generated: \${genDate}\`, { align: 'left', indent: 40 });
    doc.text(\`Organization: SentinelSOC Internal\`, { align: 'left', indent: 40 });
    doc.text(\`Lead Analyst: \${analystName}\`, { align: 'left', indent: 40 });
    doc.text(\`Report ID: \${reportId}\`, { align: 'left', indent: 40 });
    
    doc.moveDown(8);
    doc.fontSize(10).font('Helvetica-Bold').fillColor(colors.critical).text('CONFIDENTIAL - INTERNAL USE ONLY', { align: 'left', indent: 40 });
    
    doc.addPage();

    // --- Executive Summary ---
    doc.fontSize(22).font('Helvetica-Bold').fillColor(colors.primary).text('Executive Summary');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(1.5);
    
    const total = incidentsStore.length;
    const open = incidentsStore.filter(i => ['NEW', 'INVESTIGATING'].includes(i.status)).length;
    const closed = incidentsStore.filter(i => ['CONTAINED', 'RESOLVED', 'FALSE_POSITIVE'].includes(i.status)).length;
    const critical = incidentsStore.filter(i => i.severity === 'CRITICAL').length;
    const high = incidentsStore.filter(i => i.severity === 'HIGH').length;
    const med = incidentsStore.filter(i => i.severity === 'MEDIUM').length;
    const low = incidentsStore.filter(i => i.severity === 'LOW' || i.severity === 'INFORMATIONAL').length;

    // KPI Cards (simulated with styled text and boxes)
    const startY = doc.y;
    const boxWidth = 150;
    
    // Total
    doc.rect(50, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica').text('Total Incidents', 60, startY + 10);
    doc.fillColor(colors.primary).fontSize(24).font('Helvetica-Bold').text(total.toString(), 60, startY + 25);
    
    // Open
    doc.rect(210, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica').text('Active Investigations', 220, startY + 10);
    doc.fillColor(colors.critical).fontSize(24).font('Helvetica-Bold').text(open.toString(), 220, startY + 25);

    // Automation
    doc.rect(370, startY, boxWidth, 60).fillAndStroke(colors.light, colors.border);
    doc.fillColor(colors.text).fontSize(10).font('Helvetica').text('SOAR Automation Rate', 380, startY + 10);
    doc.fillColor(colors.accent).fontSize(24).font('Helvetica-Bold').text('88.5%', 380, startY + 25);

    doc.x = 50;
    doc.y = startY + 80;

    // Severity Breakdown Bars
    doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.primary).text('Severity Distribution');
    doc.moveDown(0.5);
    
    const drawBar = (label, count, color, totalCount) => {
      const barY = doc.y;
      doc.fontSize(10).font('Helvetica').fillColor(colors.text).text(label, 50, barY + 2);
      const percentage = totalCount > 0 ? count / totalCount : 0;
      const barWidth = Math.max(percentage * 300, 5); // min 5px
      doc.rect(120, barY, barWidth, 12).fill(color);
      doc.fillColor(colors.text).text(count.toString(), 130 + barWidth, barY + 2);
      doc.moveDown(0.5);
    };

    drawBar('CRITICAL', critical, colors.critical, total);
    drawBar('HIGH', high, colors.high, total);
    drawBar('MEDIUM', med, colors.medium, total);
    drawBar('LOW', low, colors.low, total);
    
    doc.moveDown(2);

    // --- Incident Summary Table ---
    doc.x = 50;
    doc.fontSize(18).font('Helvetica-Bold').fillColor(colors.primary).text('Incident Log');
    doc.moveDown(1);

    const incidentRows = incidentsStore.map(inc => [
      inc.id,
      inc.title,
      inc.severity,
      inc.status,
      inc.assignee || 'Unassigned',
      new Date(inc.createdAt).toLocaleDateString()
    ]);

    await doc.table({
      headers: ["ID", "Title", "Severity", "Status", "Assignee", "Date"],
      rows: incidentRows
    }, {
      prepareHeader: () => doc.font("Helvetica-Bold").fontSize(9).fillColor(colors.primary),
      prepareRow: (row, indexColumn, indexRow, rectRow, rectCell) => {
        doc.font("Helvetica").fontSize(8).fillColor(colors.text);
        if (indexColumn === 2) { // Severity column
           doc.fillColor(getSeverityColor(row[2]));
           doc.font("Helvetica-Bold");
        }
      },
      padding: 5
    });

    doc.addPage();

    // --- Detailed AI Investigations ---
    doc.fontSize(22).font('Helvetica-Bold').fillColor(colors.primary).text('Detailed Investigations');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(1.5);

    for (const inc of incidentsStore) {
      checkPageBreak(250);
      
      // Header with badge
      const headerY = doc.y;
      doc.rect(50, headerY, doc.page.width - 100, 24).fill(colors.light);
      doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.primary).text(\`[\${inc.id}] \${inc.title}\`, 60, headerY + 6);
      
      // Severity Badge
      const sevColor = getSeverityColor(inc.severity);
      doc.rect(doc.page.width - 120, headerY + 4, 60, 16).fill(sevColor);
      doc.fontSize(8).fillColor('#ffffff').text(inc.severity, doc.page.width - 120, headerY + 9, { width: 60, align: 'center' });
      
      doc.x = 50;
      doc.y = headerY + 30;

      // Status & Assignee
      doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.text).text('Status: ', { continued: true }).font('Helvetica').text(inc.status, { continued: true });
      doc.text('  |  ', { continued: true });
      doc.font('Helvetica-Bold').text('Assignee: ', { continued: true }).font('Helvetica').text(inc.assignee || 'Unassigned');
      doc.moveDown(1);

      if (inc.aiTriage) {
        doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.accent).text('AI Investigation Synthesis');
        doc.moveDown(0.3);
        
        doc.fontSize(9).font('Helvetica').fillColor(colors.text);
        doc.text(inc.aiTriage.summary || 'No summary available.', { align: 'justify' });
        doc.moveDown(0.5);
        
        doc.font('Helvetica-Bold').text('Root Cause Hypothesis:');
        doc.font('Helvetica').text(inc.aiTriage.rootCauseHypothesis || 'N/A', { align: 'justify' });
        doc.moveDown(0.5);

        // Confidence & Severity Metric
        doc.font('Helvetica-Bold').text(\`Confidence Score: \${inc.aiTriage.confidenceScore}%  |  AI Severity Score: \${inc.aiTriage.severityScore}/100\`);
        doc.moveDown(1);
      } else {
        doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('Manual investigation - no AI telemetry available.');
        doc.moveDown(1);
      }

      // Timeline Highlights
      if (inc.timeline && inc.timeline.length > 0) {
        doc.fontSize(10).font('Helvetica-Bold').fillColor(colors.primary).text('Timeline Highlights');
        doc.moveDown(0.3);
        inc.timeline.slice(0, 3).forEach(t => {
          doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.secondary).text(new Date(t.timestamp).toLocaleString(), { continued: true });
          doc.font('Helvetica').fillColor(colors.text).text(\` - \${t.action} (\${t.actor})\`);
        });
        doc.moveDown(1);
      }

      // Recommendations
      doc.fontSize(10).font('Helvetica-Bold').fillColor(colors.primary).text('Actionable Recommendations');
      doc.moveDown(0.3);
      if (inc.category === 'RANSOMWARE') {
        doc.fontSize(9).font('Helvetica').fillColor(colors.text).text('• Immediately isolate affected subnet (VLAN containment).\n• Reset compromised privileged credentials.\n• Initiate forensic image capture before remediation.');
      } else if (inc.category === 'PHISHING') {
         doc.fontSize(9).font('Helvetica').fillColor(colors.text).text('• Purge malicious email from all Exchange inboxes.\n• Enforce forced MFA reset for affected users.\n• Add malicious domains to DNS sinkhole.');
      } else {
         doc.fontSize(9).font('Helvetica').fillColor(colors.text).text('• Review EDR telemetry for lateral movement.\n• Update firewall blocklists with identified IOCs.');
      }
      doc.moveDown(2);
    }

    doc.addPage();

    // --- Threat Intelligence & MITRE ---
    doc.fontSize(22).font('Helvetica-Bold').fillColor(colors.primary).text('Threat Intelligence Landscape');
    doc.moveDown(0.5);
    doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
    doc.moveDown(1.5);

    let allIOCs = [];
    let mitreMappings = [];
    
    incidentsStore.forEach(inc => {
      if (inc.artifacts) {
        inc.artifacts.forEach(art => {
           allIOCs.push([art.type, art.value, art.reputation || 'UNKNOWN', inc.id]);
        });
      }
      if (inc.aiTriage?.mitreMappings) {
        inc.aiTriage.mitreMappings.forEach(m => {
          mitreMappings.push([m.tactic || 'N/A', m.techniqueId || 'N/A', m.techniqueName || 'N/A']);
        });
      }
    });

    if (mitreMappings.length > 0) {
       doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.primary).text('MITRE ATT&CK Map');
       doc.moveDown(0.5);
       // Remove duplicates
       const uniqueMitre = Array.from(new Set(mitreMappings.map(m => JSON.stringify(m)))).map(m => JSON.parse(m));
       await doc.table({
         headers: ["Tactic", "ID", "Technique Name"],
         rows: uniqueMitre
       }, {
         prepareHeader: () => doc.font("Helvetica-Bold").fontSize(9).fillColor(colors.primary),
         prepareRow: () => doc.font("Helvetica").fontSize(8).fillColor(colors.text)
       });
       doc.moveDown(2);
    }

    doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.primary).text('Extracted Indicators of Compromise (IOCs)');
    doc.moveDown(0.5);
    if (allIOCs.length > 0) {
       await doc.table({
         headers: ["Type", "Value", "Reputation", "Source Incident"],
         rows: allIOCs
       }, {
         prepareHeader: () => doc.font("Helvetica-Bold").fontSize(9).fillColor(colors.primary),
         prepareRow: (row, indexColumn) => {
           doc.font("Helvetica").fontSize(8).fillColor(colors.text);
           if (indexColumn === 2) {
             if (row[2] === 'MALICIOUS') doc.fillColor(colors.critical).font("Helvetica-Bold");
             else if (row[2] === 'SUSPICIOUS') doc.fillColor(colors.high).font("Helvetica-Bold");
             else if (row[2] === 'BENIGN') doc.fillColor(colors.low);
           }
         }
       });
    } else {
       doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text('No structured IOCs were extracted during this reporting period.');
    }

    // --- Footer / Page Numbers ---
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      
      // Footer text
      doc.fontSize(8).font('Helvetica').fillColor(colors.text).text(
        \`SentinelSOC Enterprise Report  |  Confidential\`,
        50,
        doc.page.height - 40,
        { align: 'left', lineBreak: false }
      );

      // Page numbers
      doc.text(
        \`Page \${i + 1} of \${range.count}\`,
        0,
        doc.page.height - 40,
        { align: 'right', margins: { right: 50 } }
      );
    }

    doc.end();
  });
`;

let code = fs.readFileSync('server.ts', 'utf8');
const regex = /  app\.get\('\/api\/reports\/export\/pdf'.*?\}\);/s;
code = code.replace(regex, exportPdfRoute);
fs.writeFileSync('server.ts', code);
console.log('Advanced PDF generation script applied.');
