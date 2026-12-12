const path = require('node:path');
const express = require('express');
const { categories, calculateBmi, parsePositiveNumber } = require('./bmi');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));

function renderCalculator(res, { status = 200, values = {}, errors = {}, result = null } = {}) {
  return res.status(status).render('index', { categories, values, errors, result });
}

app.get('/', (_req, res) => {
  return renderCalculator(res);
});

app.post('/calculate-bmi', express.urlencoded({ extended: false }), (req, res) => {
  const values = {
    weight: typeof req.body?.weight === 'string' ? req.body.weight : '',
    height: typeof req.body?.height === 'string' ? req.body.height : '',
  };
  const weight = parsePositiveNumber(values.weight);
  const height = parsePositiveNumber(values.height);

  const errors = {};
  if (weight === null) errors.weight = 'Enter a weight greater than zero.';
  if (height === null) errors.height = 'Enter a height greater than zero.';

  if (errors.weight || errors.height) {
    return renderCalculator(res, { status: 400, values, errors });
  }

  const result = calculateBmi(weight, height);
  if (result === null) {
    errors.calculation = 'The BMI is outside the supported numeric range. Check your measurements.';
    return renderCalculator(res, { status: 400, values, errors });
  }

  return renderCalculator(res, { values, result });
});

module.exports = app;
