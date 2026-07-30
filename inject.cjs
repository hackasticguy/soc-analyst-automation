const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

const injection = `
import multer from 'multer';
import fs_node from 'fs';

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = 'uploads/avatars';
    if (!fs_node.existsSync(dir)){
        fs_node.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_'));
  }
});
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

let mockUser = {
  id: 'usr-101',
  email: 'analyst@sentinelsoc.internal',
  full_name: 'Alex Mercer',
  role: 'LEAD_ANALYST',
  is_active: true,
  department: 'Security Operations Center',
  avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  last_login: new Date().toISOString(),
};

app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

app.post('/api/auth/login', (req, res) => {
  mockUser.last_login = new Date().toISOString();
  res.json({
    access_token: 'mock-jwt-token-sentinel-soc-2026',
    refresh_token: 'mock-refresh-token-sentinel-soc-2026',
    token_type: 'bearer',
    user: mockUser,
  });
});

app.get('/api/auth/me', (req, res) => {
  res.json(mockUser);
});

app.get('/api/profile', (req, res) => {
  res.json(mockUser);
});

app.put('/api/profile', (req, res) => {
  mockUser = { ...mockUser, ...req.body };
  res.json(mockUser);
});

app.post('/api/profile/avatar', (req, res, next) => {
  upload.single('avatar')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    next();
  });
}, (req, res) => {
  if (req.file) {
    mockUser.avatar_url = \`/uploads/avatars/\${req.file.filename}\`;
  }
  res.json(mockUser);
});

app.delete('/api/profile/avatar', (req, res) => {
  mockUser.avatar_url = undefined;
  res.json(mockUser);
});
`;

code = code.replace(
  "  app.use(express.json());",
  "  app.use(express.json());\n" + injection
);

fs.writeFileSync('server.ts', code);
