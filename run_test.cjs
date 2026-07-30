const { generateEnterpriseReport } = require('./dist/server.cjs');
const fs = require('fs');
const doc = generateEnterpriseReport({ incidents: [], metrics: {} }, { send: () => {}, setHeader: () => {} });
// wait, generateEnterpriseReport pipes to res.
