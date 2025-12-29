const express = require('express');
const {Policy, Illustration} = require('../dbconfig');

const router = express.Router();

// SAVE ILLUSTRATION
router.post('/save', async (req, res) => {
  try {
    const { policyId, rows } = req.body;

    const policy = await Policy.findByPk(policyId);
    if (!policy) return res.status(404).json({ error: 'Policy not found' });

    const created = await Illustration.bulkCreate(
      rows.map(r => ({
        policyId,
        year: r.year,
        age: r.age,
        annualPremium: r.annualPremium,
        premiumPaidToDate: r.premiumPaidToDate,
        projectedBenefit: r.projectedBenefit,
        deathBenefit: r.deathBenefit
      }))
    );

    res.json({ count: created.length });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
