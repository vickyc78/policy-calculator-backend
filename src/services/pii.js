const crypto = require('crypto');

function maskName(name) {
  if (!name || name.length < 2) return '*';
  return `${name[0]}${'*'.repeat(Math.max(name.length - 2, 1))}${name[name.length - 1]}`;
}

function maskDOB(dob) {
  return '****-**-**';
}

function maskMobile(mobile) {
  if (!mobile) return '';
  return `******${mobile.slice(-4)}`;
}

function maskPII({ name, dob, mobile }) {
  return {
    nameMasked: maskName(name),
    dobMasked: maskDOB(dob),
    mobileMasked: maskMobile(mobile),
  };
}

// Demo symmetric encryption (replace with KMS)
function encryptPII(obj) {
  const key = crypto.createHash('sha256').update(process.env.PII_KEY || 'pii_key').digest();
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let enc = cipher.update(JSON.stringify(obj), 'utf8', 'base64');
  enc += cipher.final('base64');
  return `${iv.toString('base64')}:${enc}`;
}

module.exports = { maskPII, encryptPII };
