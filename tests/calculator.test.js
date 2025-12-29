const { calculate } = require('../src/services/calculator');

test('calculates illustration for 10-year term', () => {
  const policy = {
    type: 'Term',
    dob: '1990-01-01',
    premiumAmount: 10000,
    sumAssured: 500000,
    termYears: 10,
    premiumFrequency: 'Yearly',
    riders: []
  };
  const result = calculate(policy);
  expect(result.illustration.length).toBe(10);
  expect(result.illustration[0]).toHaveProperty('projectedBenefit');
});
