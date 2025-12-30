const { validatePolicyInput } = require('../services/validator');
const { calculate } = require('../services/calculator');
const { Policy, sequelize } = require('../dbconfig');
const { maskPII, encryptPII } = require('../services/pii');
const jobs = new Map();
const fs = require('fs');
const csv = require('csv-parser');

exports.calculatePolicy = (req, res) => {
  const { error, value } = validatePolicyInput(req.body);
  if (error) return res.status(400).json({ error: error.details?.[0]?.message || 'Invalid input' });

  const result = calculate(value);
  res.json(result);
};

exports.savePolicy = async (req, res) => {
  const { error, value } = validatePolicyInput(req.body);
  if (error) return res.status(400).json({ error: error.details?.[0]?.message || 'Invalid input' });

  const transaction = await sequelize.transaction();
  try {
    const illustrationResult = calculate(value);
    const masked = maskPII(value);
    const ciphertext = encryptPII({ name: value.name, dob: value.dob, mobile: value.mobile });
    const record = await Policy.create({
      userId: req.user.userId,
      ...value,
      ...masked,
      piiCiphertext: ciphertext,
      illustrationData: illustrationResult.illustration 
    }, { transaction });
    await transaction.commit();
    res.status(201).json({ id: record.id });
  } catch (err) {
    await transaction.rollback();
    res.status(500).json({ error: 'Database save failed' });
  }
};

exports.uploadBatch = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

  const jobId = `job_${Date.now()}`;
  global.jobs = global.jobs || new Map();
  global.jobs.set(jobId, { status: 'processing', processed: 0, total: 0 });

  res.status(202).json({ jobId, message: 'Bulk processing started' });

  // Background Processing logic
  const results = [];
  let batch = [];
  const BATCH_SIZE = 1000;

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on('data', async (row) => {
      const policyData = {
        ...row,
        sumAssured: parseFloat(row.sumAssured),
        premiumAmount: parseFloat(row.premiumAmount),
        termYears: parseInt(row.termYears)
      };

      const illustration = calculate(policyData);
      const masked = maskPII(policyData);
      const ciphertext = encryptPII({ name: row.name, dob: row.dob, mobile: row.mobile });

      batch.push({
        userId: req.user.id,
        ...policyData,
        ...masked,
        piiCiphertext: ciphertext,
        illustrationData: illustration.illustration
      });

      if (batch.length >= BATCH_SIZE) {
        const currentBatch = [...batch];
        batch = [];
        await Policy.bulkCreate(currentBatch);
        
        const job = global.jobs.get(jobId);
        global.jobs.set(jobId, { ...job, processed: job.processed + currentBatch.length });
      }
    })
    .on('end', async () => {
      if (batch.length > 0) {
        await Policy.bulkCreate(batch);
      }
      global.jobs.set(jobId, { status: 'completed', processed: 'all' });
      fs.unlinkSync(req.file.path);
    });
};

exports.getJobStatus = (req, res) => {
  const job = jobs.get(req.params.jobId);
  if (!job) return res.status(404).json({ error: 'Job not found' });
  res.json(job);
};
