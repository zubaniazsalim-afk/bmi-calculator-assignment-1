# Assignment 1 · BMI Calculator

A web application built with Node.js and Express for Assignment 1. It takes weight in kilograms and height in meters, calculates the body mass index (BMI), and displays its category.

## Getting started

You need Node.js 22 or later and npm. Open a terminal in the directory containing `package.json`.

```powershell
npm ci
npm start
```

Open [http://localhost:3000](http://localhost:3000). To try the calculator, enter **70** for weight and **1.75** for height. The page should display **22.86 kg/m²** and **Normal weight**.

Press `Ctrl+C` in the terminal to stop the server. Run `npm test` to run the automated tests. The tests start their own server on an available port.

## Project structure

| File | Purpose |
| --- | --- |
| `package.json` and `package-lock.json` | Start and test commands, dependencies, and locked dependency versions |
| `server.js` | Starts the application on port 3000 |
| `app.js` | Defines both routes and handles the values submitted through the form |
| `bmi.js` | Validates numeric input, calculates BMI, and selects the category |
| `views/index.ejs` | HTML template for the form, results, and validation messages |
| `public/styles.css` | Responsive layout, field styles, and category colors |
| `test/` | Tests for calculations and HTTP responses |

## How a request flows through the application

1. **Start the server.** `server.js` calls `app.listen(3000)`. Node.js starts accepting HTTP requests on port 3000.
2. **Open the form.** The browser sends `GET /`. Express passes the request to the handler in `app.js`. The handler calls `res.render`, and EJS turns the template into HTML. The browser requests the stylesheet separately at `/styles.css`.
3. **Submit the form.** Clicking the button with type `submit` sends the `weight` and `height` fields in the body of a `POST /calculate-bmi` request. The field names come from the `name` attributes on the inputs.
4. **Read and validate the values.** `express.urlencoded()` parses the request body and exposes the fields through `req.body`. Form values arrive as strings. `parsePositiveNumber` checks the format, converts the string using `Number()`, and accepts only finite numbers greater than zero. For invalid input, the server returns the form with a message next to the field and HTTP status 400.
5. **Calculate BMI.** `calculateBmi` divides weight by height squared. In JavaScript, `weight / height / height` gives the same result. For example, `70 / 1.75 / 1.75 ≈ 22.8571`. The function checks each category's upper limit to select the category. The page usually displays two decimal places. It shows more digits if rounding would display zero or move the shown value into the next category.
6. **Return the result.** Express sends HTML with HTTP status 200. EJS inserts the BMI value, the category name, and its CSS class, such as `normal`. CSS colors the result panel below the form. The input fields retain their values so the user can run another calculation.

### BMI category thresholds

| Category | BMI range | Color |
| --- | --- | --- |
| Underweight | BMI < 18.5 | Blue |
| Normal weight | 18.5 ≤ BMI < 25 | Green |
| Overweight | 25 ≤ BMI < 30 | Yellow |
| Obese | BMI ≥ 30 | Red |

The assignment PDF lists the upper limits as `< 24.9` and `< 29.9`, leaving gaps from 24.9 to below 25 and from 29.9 to below 30. The calculator uses continuous ranges so every valid BMI belongs to exactly one category. [CDC adult BMI categories](https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html)

## Preparing for the assignment defense

1. Open the form and calculate BMI for 70 kg and 1.75 m. Show the value and category, then repeat the calculation with 95 kg at the same height. The result should be **31.02**, in the **Obese** category.
2. Enter `0` in the height field and click **Calculate BMI**. Show the error message and explain that the server validates the inputs before calculating BMI.
3. Open `app.js` and show the `app.get` and `app.post` routes. Open `bmi.js` and explain how the function selects the category when BMI is exactly 25.

| Question | Answer in plain language |
| --- | --- |
| How do Node.js and Express differ? | Node.js runs JavaScript on the server. Express runs on top of Node.js and connects requests to their handlers. |
| What is a route? | A route connects an HTTP method and path to a function. `GET /` and `POST /calculate-bmi` have separate handlers. |
| Why use two HTTP methods? | `GET` requests the form. `POST` sends the values in the request body for the server to process. |
| What is middleware? | Middleware is a function that Express runs while handling a request. For example, `express.urlencoded()` prepares `req.body` before the calculation handler runs. |
| Why validate on the server if the form uses `required`? | `required` helps users fill in the browser form. A client can send a request directly, so the server checks every value it receives. |
| Why is the calculation in `bmi.js`? | The formula only needs two numbers. Keeping it in a separate module makes it possible to test without a browser or HTTP request. |
| What does HTTP 400 mean here? | The server received the request, but the field values are invalid for the calculation. |
| Why include `package-lock.json`? | It locks the dependency tree to specific versions. `npm ci` installs dependencies using that file. |

### Grading criteria

| Criterion | What to demonstrate |
| --- | --- |
| Functionality and Implementation (30%) | The form, correct results, all four categories, error messages, and `npm test` |
| Code Structure and Organization (10%) | The routes in `app.js` and the calculation function in `bmi.js` |
| Styling and User Interface (10%) | Category colors, unit labels, and the layout on a narrow screen |
| Defense (50%) | A working demonstration and an explanation of the request flow from form submission to response |
