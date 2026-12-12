const categories = [
  { id: 'underweight', label: 'Underweight', upperLimit: 18.5, range: 'Below 18.5' },
  { id: 'normal', label: 'Normal weight', upperLimit: 25, range: '18.5 to below 25' },
  { id: 'overweight', label: 'Overweight', upperLimit: 30, range: '25 to below 30' },
  { id: 'obese', label: 'Obese', upperLimit: Infinity, range: '30 and above' },
];

function parsePositiveNumber(input) {
  const text = input.trim();
  const decimalNumber = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;

  if (!decimalNumber.test(text)) return null;

  const number = Number(text);
  return Number.isFinite(number) && number > 0 ? number : null;
}

function calculateBmi(weight, height) {
  // Divide twice to apply kg / m² without overflowing when squaring an extreme height.
  const rawBmi = weight / height / height;
  // Remove floating-point noise that can move a value across a category boundary.
  const bmi = Number(rawBmi.toPrecision(15));

  if (!Number.isFinite(bmi) || bmi <= 0) return null;

  const category = categories.find(({ upperLimit }) => bmi < upperLimit);
  const rounded = bmi.toFixed(2);

  // Keep extra digits if rounding would show zero or the next category's threshold.
  const value = Number(rounded) > 0 && Number(rounded) < category.upperLimit
    ? rounded
    : String(bmi);

  return { value, category };
}

module.exports = { categories, calculateBmi, parsePositiveNumber };
