const assert = require('node:assert/strict');
const { test } = require('node:test');
const { calculateBmi, parsePositiveNumber } = require('../bmi');

test('calculates BMI from kilograms and meters', () => {
  const result = calculateBmi(70, 1.75);
  assert.equal(result.value, '22.86');
  assert.equal(result.category.id, 'normal');
});

const categoryCases = [
  [18.499, 'underweight'],
  [18.5, 'normal'],
  [24.9, 'normal'],
  [24.999, 'normal'],
  [25, 'overweight'],
  [29.9, 'overweight'],
  [29.999, 'overweight'],
  [30, 'obese'],
];

for (const [bmi, expectedCategory] of categoryCases) {
  test(`BMI ${bmi} belongs to ${expectedCategory}`, () => {
    const result = calculateBmi(bmi, 1);
    assert.equal(result.category.id, expectedCategory);
    assert.equal(Number(result.value) < result.category.upperLimit, true);
  });
}

test('keeps a decimal-height calculation on its exact threshold', () => {
  assert.equal(calculateBmi(30.25, 1.1).category.id, 'overweight');
  assert.equal(calculateBmi(36.3, 1.1).category.id, 'obese');
});

test('accepts positive decimal inputs, including decimal exponents', () => {
  assert.equal(parsePositiveNumber(' 70.5 '), 70.5);
  assert.equal(parsePositiveNumber('.5'), 0.5);
  assert.equal(parsePositiveNumber('1.75e0'), 1.75);
});

test('rejects empty, nondecimal, nonfinite and nonpositive inputs', () => {
  const invalid = ['', '  ', '0', '-1', 'seventy', '70kg', '0x10', 'Infinity', 'NaN', '1e999'];
  for (const input of invalid) {
    assert.equal(parsePositiveNumber(input), null, JSON.stringify(input));
  }
});

test('rejects a calculation outside the representable numeric range', () => {
  assert.equal(calculateBmi(70, 1e-200), null);
  assert.equal(calculateBmi(70, 1e200), null);
});
