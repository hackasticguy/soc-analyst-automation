# 15 — Developer & Contributor Guide

## Overview

Thank you for contributing to SentinelSOC! This guide outlines coding conventions, repository structure, pull request guidelines, and step-by-step instructions for extending the platform.

---

## Code Quality & Architecture Standards

1. **TypeScript Strictness**: Always supply explicit types. Avoid using `any`.
2. **TailwindCSS Styling**: Use utility classes directly. Maintain high-density, dark cybersecurity aesthetic standards.
3. **Icons**: Use `lucide-react` icons exclusively.
4. **State Persistence**: Store new persistence modules under `/server/` with JSON fallback persistence in `/uploads/`.
5. **No Key Exposure**: Never prefix server secrets with `VITE_`. Keep API credentials strictly server-side inside Express handlers or store managers.

---

## Extension Guides

### How to Add a New Frontend Page

1. Create page component in `src/pages/MyNewPage.tsx`.
2. Add route definition in `src/routes/index.tsx`:
   ```tsx
   const MyNewPage = React.lazy(() => import('../pages/MyNewPage'));
   // Inside AppRoutes:
   <Route path="/my-new-page" element={<ProtectedRoute><MyNewPage /></ProtectedRoute>} />
   ```
3. Add sidebar link item in `src/components/Navbar.tsx`.

### How to Add a New Backend Endpoint

1. Open `server.ts`.
2. Define Express route handler:
   ```ts
   app.post('/api/my-endpoint', (req, res) => {
     // Validate request body
     // Perform store operation
     // Return structured JSON
     res.json({ success: true, data: { result: 'ok' } });
   });
   ```
3. Test compilation using `npm run build`.

### How to Add a New Threat Intelligence Provider

1. Update `src/types/soc.ts` to include provider metadata types.
2. Add provider key entry in `server/apiKeyStore.ts`.
3. Add reconnaissance fetch function in `server/n8nThreatIntel.ts`.
4. Update UI status card in `src/components/ThreatIntelPanel.tsx`.

---

## Pull Request Checklist

- [ ] Code compiles clean without TypeScript errors (`npm run build`).
- [ ] Linter passes (`npm run lint`).
- [ ] New endpoints are documented in `docs/09_API_Reference.md`.
- [ ] No raw secrets or API keys are committed.
