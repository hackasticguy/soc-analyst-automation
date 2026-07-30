const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

code = code.replace(
`let mockUser = {
  id: 'usr-101',
  email: 'analyst@sentinelsoc.internal',
  full_name: 'Alex Mercer',
  role: 'LEAD_ANALYST',
  is_active: true,
  department: 'Security Operations Center',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  last_login: new Date().toISOString(),
};`,
`let sessionUser = {
  id: 'usr-101',
  email: 'analyst@sentinelsoc.internal',
  full_name: 'SOC Analyst',
  role: 'LEAD_ANALYST',
  is_active: true,
  department: 'Security Operations Center',
  avatar_url: undefined,
  last_login: new Date().toISOString(),
};`
);

code = code.replace(
`app.post('/api/auth/login', (req, res) => {
  mockUser.last_login = new Date().toISOString();
  res.json({
    access_token: 'mock-jwt-token-sentinel-soc-2026',
    refresh_token: 'mock-refresh-token-sentinel-soc-2026',
    token_type: 'bearer',
    user: mockUser,
  });
});`,
`app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;
  
  // If this is the "sso.analyst@sentinelsoc.internal" email from Google
  if (email === 'sso.analyst@sentinelsoc.internal') {
    sessionUser.email = email;
    sessionUser.full_name = 'Google SSO Analyst';
    sessionUser.avatar_url = undefined; // Will fallback to ui-avatars in frontend
  } else if (email) {
    sessionUser.email = email;
    sessionUser.full_name = email.split('@')[0] || 'Analyst';
  }
  
  sessionUser.last_login = new Date().toISOString();
  res.json({
    access_token: 'mock-jwt-token-sentinel-soc-2026',
    refresh_token: 'mock-refresh-token-sentinel-soc-2026',
    token_type: 'bearer',
    user: sessionUser,
  });
});`
);

code = code.replace(/mockUser/g, 'sessionUser');

fs.writeFileSync('server.ts', code);
