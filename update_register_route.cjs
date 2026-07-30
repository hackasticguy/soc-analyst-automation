const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const registerRoute = `
app.post('/api/auth/register', (req, res) => {
  const { email, full_name, role } = req.body;
  
  sessionUser.id = 'usr-' + Date.now();
  sessionUser.email = email || 'analyst@sentinelsoc.internal';
  sessionUser.full_name = full_name || email?.split('@')[0] || 'Analyst';
  sessionUser.role = role || 'TIER2_ANALYST';
  sessionUser.department = 'Cyber Defense Division';
  sessionUser.avatar_url = undefined;
  sessionUser.last_login = new Date().toISOString();
  
  res.json({
    access_token: 'mock-jwt-token-sentinel-soc-2026',
    refresh_token: 'mock-refresh-token-sentinel-soc-2026',
    token_type: 'bearer',
    user: sessionUser,
  });
});
`;

code = code.replace(
  "app.post('/api/auth/login', (req, res) => {",
  registerRoute + "\napp.post('/api/auth/login', (req, res) => {"
);

fs.writeFileSync('server.ts', code);
