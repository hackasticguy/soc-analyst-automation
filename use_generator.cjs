const fs = require('fs');

let code = fs.readFileSync('server.ts', 'utf8');

// The route starts at "app.get('/api/reports/export/pdf'"
// It goes all the way to "app.get('/api/reports/analytics'"

const replacement = `
  app.get('/api/reports/export/pdf', async (req, res) => {
    try {
      const { generateEnterpriseReport } = require('./server/pdfGenerator');
      // For now, mock a session user
      const sessionUser = { full_name: 'SOC Analyst' };
      await generateEnterpriseReport(res, incidentsStore, sessionUser);
    } catch (error) {
      console.error('Error generating PDF:', error);
      res.status(500).json({ error: 'Failed to generate PDF report' });
    }
  });

  app.get('/api/reports/analytics',`;

const regex = /app\.get\('\/api\/reports\/export\/pdf', async \(req, res\) => \{[\s\S]*?app\.get\('\/api\/reports\/analytics',/g;

if (regex.test(code)) {
  code = code.replace(regex, replacement);
  
  // also need to import PDFDocument if not imported, but the old agent did it in pdfGenerator!
  fs.writeFileSync('server.ts', code);
  console.log("Successfully hooked up generator.");
} else {
  console.log("Regex failed to find the route");
}
