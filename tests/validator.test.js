const { validatePolicyInput } = require('../src/services/validator');

test('rejects underage', () => {
  const { error } = validatePolicyInput({
    type: 'Term', dob: '2010-01-01', premiumAmount: 10000, sumAssured: 500000,
    termYears: 10, premiumFrequency: 'Yearly', riders: [], name: 'Aman', mobile: '9999999999'
  });
  expect(error).toBeTruthy();
});

test('accepts valid payload', () => {
  const { error, value } = validatePolicyInput({
    type: 'Term', dob: '1990-01-01', premiumAmount: 10000, sumAssured: 500000,
    termYears: 10, premiumFrequency: 'Yearly', riders: [], name: 'Aman', mobile: '9999999999'
  });
  expect(error).toBeFalsy();
  expect(value.type).toBe('Term');
});
