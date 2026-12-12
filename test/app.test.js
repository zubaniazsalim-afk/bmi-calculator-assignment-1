const assert = require('node:assert/strict');
const { once } = require('node:events');
const { before, after, test } = require('node:test');
const app = require('../app');

let server;
let baseUrl;

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
});

function submitForm(fields) {
  return fetch(`${baseUrl}/calculate-bmi`, {
    method: 'POST',
    body: new URLSearchParams(fields),
  });
}

test('GET / returns the required HTML form', async () => {
  const response = await fetch(baseUrl);
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(html, /action="\/calculate-bmi" method="post"/);
  assert.match(html, /name="weight"/);
  assert.match(html, /name="height"/);
  assert.doesNotMatch(html, /id="result-title"/);
});

test('GET /styles.css returns the stylesheet', async () => {
  const response = await fetch(`${baseUrl}/styles.css`);
  const css = await response.text();
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/css/);
  assert.match(css, /@media/);
});

const resultCases = [
  ['50', '16.33', 'underweight', 'Underweight'],
  ['70', '22.86', 'normal', 'Normal weight'],
  ['80', '26.12', 'overweight', 'Overweight'],
  ['95', '31.02', 'obese', 'Obese'],
];

for (const [weight, bmi, categoryId, label] of resultCases) {
  test(`POST /calculate-bmi displays the ${label} result`, async () => {
    const response = await submitForm({ weight, height: '1.75' });
    const html = await response.text();
    assert.equal(response.status, 200);
    assert.ok(html.includes(`class="result ${categoryId}"`));
    assert.ok(html.includes(`class="score">${bmi}</strong>`));
    assert.ok(html.includes(`class="category-tag">${label}</p>`));
  });
}

test('POST returns a field error and keeps the valid entry when the height is zero', async () => {
  const response = await submitForm({ weight: '70', height: '0' });
  const html = await response.text();
  assert.equal(response.status, 400);
  assert.match(html, /value="70"/);
  assert.match(html, /id="height-error"/);
  assert.doesNotMatch(html, /id="result-title"/);
});

test('POST returns validation messages for blank or nonnumeric fields', async () => {
  const response = await submitForm({ height: 'tall' });
  const html = await response.text();
  assert.equal(response.status, 400);
  assert.match(html, /id="weight-error"/);
  assert.match(html, /id="height-error"/);
});

test('POST rejects repeated values for a single field', async () => {
  const response = await submitForm([['height', '1.75'], ['weight', '70'], ['weight', '80']]);
  const html = await response.text();
  assert.equal(response.status, 400);
  assert.match(html, /id="weight-error"/);
});

test('POST reports an unrepresentable calculation without showing a result', async () => {
  const response = await submitForm({ weight: '70', height: '1e-200' });
  const html = await response.text();
  assert.equal(response.status, 400);
  assert.match(html, /outside the supported numeric range/);
  assert.doesNotMatch(html, /id="result-title"/);
});
