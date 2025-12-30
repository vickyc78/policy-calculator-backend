const { completedAge } = require('./validator');

function getRate(type, age) {
  const ageAdj = age < 30 ? 0.01 : age < 45 ? 0.005 : -0.005;
  if (type === 'Term') return 0.05 + ageAdj;
  if (type === 'ULIP') return 0.07 + ageAdj;
  if (type === 'Endowment') return 0.04 + ageAdj;
  return 0.03;
}

function annualPremium(freq, amount) {
  return freq === 'Monthly' ? amount * 12 : amount;
}

function riderAnnualCost(riders, premiumBase) {
  return (riders || []).reduce((acc, r) => acc + premiumBase * (r.rate || 0), 0);
}

function calculate(policy) {
  const ageStart = completedAge(policy.dob);
  const rows = [];
  let acc = 0;
  const baseAnnualPremium = annualPremium(policy.premiumFrequency, policy.premiumAmount);
  const expenseRatio = 0.05;

  for (let y = 1; y <= policy.termYears; y++) {
    const thisYearPremium = baseAnnualPremium * (1 - expenseRatio);
    const riderCost = riderAnnualCost(policy.riders, baseAnnualPremium);
    acc += Math.max(thisYearPremium - riderCost, 0);

    const rate = getRate(policy.type, ageStart + y - 1);
    acc *= (1 + rate);

    rows.push({
      year: y,
      age: ageStart + y,
      annualPremium: baseAnnualPremium, 
      premiumPaidToDate: parseFloat((baseAnnualPremium * y).toFixed(2)),
      accumulatedValue: parseFloat(acc.toFixed(2)),
      projectedBenefit: parseFloat(Math.max(policy.sumAssured, acc).toFixed(2))
    });
  }

  return { 
    illustration: rows,
    totalAnnualPremium: baseAnnualPremium 
  };
}

module.exports = { calculate };
