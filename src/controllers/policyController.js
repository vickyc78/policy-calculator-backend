const { validatePolicyInput } = require('../services/validator');
const { calculate } = require('../services/calculator');
const { Policy } = require('../dbconfig');
const { maskPII, encryptPII } = require('../services/pii');
const jobs = new Map();

exports.calculatePolicy = (req, res) => {
  const { error, value } = validatePolicyInput(req.body);
  if (error) return res.status(400).json({ error: error.details?.[0]?.message || 'Invalid input' });

  const result = calculate(value);
  res.json(result);
};

exports.savePolicy = async (req, res) => {
  const { error, value } = validatePolicyInput(req.body);
  if (error) return res.status(400).json({ error: error.details?.[0]?.message || 'Invalid input' });

  const masked = maskPII(value);
  const ciphertext = encryptPII({ name: value.name, dob: value.dob, mobile: value.mobile });
  const record = await Policy.create({
    type: value.type,
    dobMasked: masked.dobMasked,
    nameMasked: masked.nameMasked,
    mobileMasked: masked.mobileMasked,
    sumAssured: value.sumAssured,
    termYears: value.termYears,
    premiumFrequency: value.premiumFrequency,
    premiumAmount: value.premiumAmount,
    riders: value.riders || [],
    piiCiphertext: ciphertext
  });

  res.json({ id: record.id });
};

// Async batch stubs for scalability
exports.uploadBatch = async (req, res) => {
  const jobId = `job_${Date.now()}`;
  jobs.set(jobId, { status: 'queued', processed: 0, total: 0 });
  res.status(202).json({ jobId, status: 'queued' });
};

exports.getJobStatus = (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
};
