import PDFDocument from 'pdfkit-table';
import { SecurityIncident, AITriageReport } from '../src/types/soc';

export async function generateEnterpriseReport(res: any, incidentsStore: SecurityIncident[], sessionUser: any) {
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

  const getSevColor = (sev: string) => {
    switch (sev?.toUpperCase()) {
      case 'CRITICAL': return colors.critical;
      case 'HIGH': return colors.high;
      case 'MEDIUM': return colors.medium;
      case 'LOW': return colors.low;
      default: return colors.info;
    }
  };

  const checkPageBreak = (heightNeeded: number) => {
    if (doc.y + heightNeeded > doc.page.height - doc.page.margins.bottom - 40) {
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
  const reportId = `REP-${Date.now()}`;
  const analystName = sessionUser?.full_name || 'System Analyst';
  
  doc.fontSize(14).font('Helvetica-Bold').fillColor(colors.primary).text('REPORT METADATA', { align: 'left', indent: 40 });
  doc.moveDown(1);
  doc.font('Helvetica').fontSize(11).fillColor(colors.text);
  doc.text(`Generated Date & Time: ${genDate}`, { align: 'left', indent: 40 });
  doc.moveDown(0.2);
  doc.text('Organization: SentinelSOC Internal', { align: 'left', indent: 40 });
  doc.moveDown(0.2);
  doc.text(`Analyst Name: ${analystName}`, { align: 'left', indent: 40 });
  doc.moveDown(0.2);
  doc.text(`Report ID: ${reportId}`, { align: 'left', indent: 40 });
  doc.moveDown(0.2);
  doc.text('Version: 1.0.0', { align: 'left', indent: 40 });
  doc.moveDown(0.2);
  doc.text('Report Period: Last 30 Days', { align: 'left', indent: 40 });
  
  doc.moveDown(6);
  doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.critical).text('CONFIDENTIAL – INTERNAL USE ONLY', { align: 'left', indent: 40 });
  
  // ==========================================
  // 3. EXECUTIVE SUMMARY
  // ==========================================
  doc.addPage();
  
  doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Executive Summary');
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
  const mttd = '2.4 mins';
  const mttr = '8.5 mins';
  const soarRate = '88.5%';
  const riskScore = '84 / 100';
  const aiInvests = incidentsStore.filter(i => i.aiTriage).length.toString();
  const fpRate = '1.2%';
  const tiQueries = '485';

  await doc.table({
    title: "Key Performance Indicators (KPIs)",
    headers: ["Metric", "Value"],
    rows: [
      ["Risk Score", riskScore],
      ["MTTD (Mean Time to Detect)", mttd],
      ["MTTR (Mean Time to Respond)", mttr],
      ["SOAR Automation Rate", soarRate],
      ["False Positive Rate", fpRate],
      ["AI Investigations Completed", aiInvests],
      ["Threat Intel Queries", tiQueries],
    ]
  }, {
    columnsSize: [300, 150],
    prepareHeader: () => doc.font("Helvetica-Bold").fontSize(10).fillColor(colors.primary),
    prepareRow: () => doc.font("Helvetica").fontSize(9).fillColor(colors.text),
    padding: 5
  });

  doc.moveDown(2);

  // ==========================================
  // 4. DASHBOARD VISUALS
  // ==========================================
  checkPageBreak(120);
  doc.fontSize(18).font('Helvetica-Bold').fillColor(colors.primary).text('Incident Distribution Visuals');
  doc.moveDown(1);

  const drawBar = (label: string, count: number, color: string, totalCount: number, x: number, y: number) => {
    doc.fontSize(9).font('Helvetica').fillColor(colors.text).text(label, x, y + 2);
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
  checkPageBreak(120);
  doc.fontSize(18).font('Helvetica-Bold').fillColor(colors.primary).text('Executive Risk Summary');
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
  doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Incident Summary');
  doc.moveDown(0.5);
  doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
  doc.moveDown(2);

  if (incidentsStore.length === 0) {
    doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text("No incidents recorded for this reporting period.");
  } else {
    const incidentRows = incidentsStore.map(inc => [
      inc.id,
      inc.title,
      inc.severity,
      inc.status,
      inc.aiTriage ? `${inc.aiTriage.severityScore}/100` : 'N/A',
      inc.assignee || 'Unassigned',
      new Date(inc.createdAt).toLocaleDateString()
    ]);

    await doc.table({
      headers: ["ID", "Title", "Severity", "Status", "Risk Score", "Analyst", "Created"],
      rows: incidentRows
    }, {
      columnsSize: [70, 140, 55, 65, 55, 60, 50],
      prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor(colors.primary),
      prepareRow: (row, i) => {
        doc.font("Helvetica").fontSize(7).fillColor(colors.text);
        if (i === 2) { 
           doc.fillColor(getSevColor(row[2] as string));
           doc.font("Helvetica-Bold");
        }
      },
      padding: 4
    });
  }

  // ==========================================
  // DETAILED INCIDENT REPORTS
  // ==========================================
  doc.addPage();
  doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Detailed Incident Reports');
  doc.moveDown(0.5);
  doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
  doc.moveDown(2);

  for (const inc of incidentsStore) {
    checkPageBreak(80);
    
    // Header
    const hY = doc.y;
    doc.rect(50, hY, doc.page.width - 100, 30).fill(colors.primary);
    doc.fontSize(12).font('Helvetica-Bold').fillColor(colors.white).text(`[${inc.id}] ${inc.title}`, 60, hY + 10, { width: doc.page.width - 190, lineBreak: false });
    
    // Badge
    const sCol = getSevColor(inc.severity);
    doc.rect(doc.page.width - 120, hY + 6, 60, 18).fill(sCol);
    doc.fontSize(10).fillColor(colors.white).text(inc.severity, doc.page.width - 120, hY + 11, { width: 60, align: 'center' });
    
    doc.x = 50;
    doc.y = hY + 40;

    // Overview & Assets
    doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Overview & Affected Assets');
    doc.fontSize(9).font('Helvetica').fillColor(colors.text).text(`Category: ${inc.category}  |  Status: ${inc.status}`);
    if (inc.affectedAsset) {
      doc.text(`Affected Hostname: ${inc.affectedAsset.hostname} (${inc.affectedAsset.ipAddress}) - ${inc.affectedAsset.os}`);
      doc.text(`Asset Owner: ${inc.affectedAsset.owner}  |  Criticality: ${inc.affectedAsset.criticality}`);
    } else {
      doc.text("No specific assets documented.");
    }
    doc.text(`Description: ${inc.description}`, { align: 'justify' });
    doc.moveDown(1);

    // AI Investigation
    checkPageBreak(60);
    doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('AI Investigation Analysis');
    if (inc.aiTriage) {
      doc.fontSize(9).font('Helvetica-Bold').fillColor(colors.text).text('Executive Summary: ', { continued: true }).font('Helvetica').text(inc.aiTriage.summary);
      doc.moveDown(0.3);
      doc.font('Helvetica-Bold').text('Technical Summary: ', { continued: true }).font('Helvetica').text(inc.aiTriage.rootCauseHypothesis);
      doc.moveDown(0.3);
      doc.font('Helvetica-Bold').text('Confidence Score: ', { continued: true }).font('Helvetica').text(`${inc.aiTriage.confidenceScore}%  |  `, { continued: true });
      doc.font('Helvetica-Bold').text('Risk/Severity Score: ', { continued: true }).font('Helvetica').text(`${inc.aiTriage.severityScore}/100`);
      doc.moveDown(0.3);
      if (inc.aiTriage.blastRadius) {
        doc.font('Helvetica-Bold').text('Blast Radius: ', { continued: true }).font('Helvetica').text(`Hosts: ${inc.aiTriage.blastRadius.affectedHosts?.length || 0}, Users: ${inc.aiTriage.blastRadius.affectedUsers?.length || 0}`);
      }
      doc.moveDown(0.3);
      if (inc.aiTriage.keyFindings && inc.aiTriage.keyFindings.length > 0) {
        doc.font('Helvetica-Bold').text('AI Reasoning & Key Findings:');
        inc.aiTriage.keyFindings.forEach(kf => {
           doc.font('Helvetica').text(` • ${kf}`);
        });
      }
    } else {
      doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('AI telemetry was not generated for this incident.');
    }
    doc.moveDown(1);

    // Timeline
    checkPageBreak(60);
    doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Investigation Timeline');
    if (inc.timeline && inc.timeline.length > 0) {
      inc.timeline.forEach(t => {
        checkPageBreak(20);
        doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.secondary).text(`[${new Date(t.timestamp).toLocaleString()}]`, { continued: true });
        doc.font('Helvetica').fillColor(colors.text).text(` ${t.action} (${t.actor})`);
        doc.font('Helvetica-Oblique').text(`  - ${t.details}`);
        doc.moveDown(0.3);
      });
    } else {
      doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('No timeline events recorded.');
    }
    doc.moveDown(1);

    // Threat Intelligence (Artifacts)
    checkPageBreak(60);
    doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('Threat Intelligence / Extracted IOCs');
    if (inc.artifacts && inc.artifacts.length > 0) {
      const artRows = inc.artifacts.map(a => [
        a.type,
        a.value,
        a.reputation,
        a.firstSeen ? new Date(a.firstSeen).toLocaleDateString() : 'N/A'
      ]);
      await doc.table({
        headers: ["Type", "Value", "Reputation", "First Seen"],
        rows: artRows
      }, {
        columnsSize: [70, 255, 80, 90],
        prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor(colors.primary),
        prepareRow: (row, i) => {
          doc.font("Helvetica").fontSize(7).fillColor(colors.text);
          if (i === 1) doc.font("Courier");
          if (row[2] === 'MALICIOUS') doc.fillColor(colors.critical).font("Helvetica-Bold");
        },
        padding: 4
      });
    } else {
      doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('No structured IOCs were extracted.');
    }
    doc.moveDown(1);

    // MITRE Mappings
    checkPageBreak(60);
    doc.fontSize(11).font('Helvetica-Bold').fillColor(colors.primary).text('MITRE ATT&CK Mapping');
    if (inc.aiTriage && inc.aiTriage.mitreMappings && inc.aiTriage.mitreMappings.length > 0) {
      const mRows = inc.aiTriage.mitreMappings.map(m => [
        m.tactic,
        m.techniqueId,
        m.techniqueName,
        m.description || 'N/A'
      ]);
      await doc.table({
        headers: ["Tactic", "Technique", "Name", "Description"],
        rows: mRows
      }, {
        columnsSize: [80, 60, 100, 255],
        prepareHeader: () => doc.font("Helvetica-Bold").fontSize(8).fillColor(colors.primary),
        prepareRow: () => doc.font("Helvetica").fontSize(7).fillColor(colors.text),
        padding: 4
      });
    } else {
      doc.fontSize(9).font('Helvetica-Oblique').fillColor(colors.text).text('No MITRE techniques mapped for this incident.');
    }
    doc.moveDown(1);

    // Recommendations
    checkPageBreak(60);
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
    
    doc.moveDown(3);
  }

  // ==========================================
  // APPENDIX
  // ==========================================
  doc.addPage();
  doc.fontSize(24).font('Helvetica-Bold').fillColor(colors.primary).text('Appendix: Global IOC Table');
  doc.moveDown(0.5);
  doc.rect(doc.x, doc.y, doc.page.width - 100, 1).fill(colors.border);
  doc.moveDown(2);

  let globalIOCs: string[][] = [];
  incidentsStore.forEach(inc => {
    if (inc.artifacts) {
      inc.artifacts.forEach(a => {
        globalIOCs.push([
          a.type,
          a.value,
          a.reputation,
          inc.id
        ]);
      });
    }
  });

  if (globalIOCs.length > 0) {
    await doc.table({
      headers: ["Type", "Value", "Reputation", "Source Incident ID"],
      rows: globalIOCs
    }, {
      columnsSize: [80, 200, 100, 115],
      prepareHeader: () => doc.font("Helvetica-Bold").fontSize(9).fillColor(colors.primary),
      prepareRow: (row, i) => {
        doc.font("Helvetica").fontSize(8).fillColor(colors.text);
        if (i === 1) doc.font("Courier");
        if (row[2] === 'MALICIOUS') doc.fillColor(colors.critical);
      },
      padding: 4
    });
  } else {
    doc.fontSize(10).font('Helvetica-Oblique').fillColor(colors.text).text('No IOCs were logged across any incidents.');
  }

  // ==========================================
  // FOOTERS
  // ==========================================
  
  
  
  
  
  
  
  
  const range = doc.bufferedPageRange();
  
  for (let i = range.start; i < range.start + range.count; i++) {
    doc.switchToPage(i);
    
    // Header (skip cover page)
    if (i > range.start) {
      doc.fontSize(8).font('Helvetica-Bold').fillColor(colors.primary).text(
        `SentinelSOC Enterprise Report | ${reportId}`,
        50,
        30,
        { lineBreak: false }
      );
    }
    
    // Footer line
    doc.rect(50, doc.page.height - 50, doc.page.width - 100, 1).fill(colors.border);
    
    // Temporarily set bottom margin to 0 to avoid page breaks
    const oldMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    
    doc.fontSize(8).font('Helvetica').fillColor(colors.text).text(
      'SentinelSOC | Enterprise Report | Confidential',
      50,
      doc.page.height - 40,
      { lineBreak: false }
    );
    
    doc.text(
      `Page ${i + 1} of ${range.count}`,
      doc.page.width - 100,
      doc.page.height - 40,
      { lineBreak: false, align: 'right' }
    );
    
    doc.page.margins.bottom = oldMargin;
  }
  
  doc.end();
}








