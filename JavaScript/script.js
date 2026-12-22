const display = document.getElementById('display');

// While testing on your own computer use the localhost address.
// After you deploy the API, replace it with your hosted address, e.g.
// 'https://your-api.onrender.com/api/calculator/calculate'
// (If this page is served from the API's own wwwroot folder, '/api/calculator/calculate' works.)
const API_URL = 'http://localhost:5174/api/calculator/calculate';

const OPERATIONS = { '+': 'add', '-': 'subtract', '*': 'multiply', '/': 'divide' };
const OPERATORS = Object.keys(OPERATIONS);

let hasError = false;       // the display is showing an error message
let justCalculated = false; // the display is showing a result
let busy = false;           // waiting for the server

function showError(message) {
  display.value = message;
  hasError = true;
  justCalculated = false;
}

function clearError() {
  if (hasError) {
    display.value = '';
    hasError = false;
  }
}

function appendValue(val) {
  if (busy) return;
  clearError(); // an error message disappears as soon as you press a key

  const isOperator = OPERATORS.includes(val);

  // After a result: a digit starts a new calculation, an operator continues from the result.
  if (justCalculated && !isOperator) display.value = '';
  justCalculated = false;

  const current = display.value;
  const last = current.slice(-1);

  if (isOperator) {
    // Empty display: only "-" is allowed (negative number). + * / are ignored.
    if (current === '') {
      if (val === '-') display.value = '-';
      return;
    }
    // A lone "-" can't be followed by an operator.
    if (current === '-') return;
    // No operator right after a dot (e.g. "2.+").
    if (last === '.') return;
    // Two operators in a row: the new one replaces the old one.
    if (OPERATORS.includes(last)) {
      display.value = current.slice(0, -1) + val;
      return;
    }
    display.value = current + val;
    return;
  }

  if (val === '.') {
    const lastNumber = current.split(/[+\-*/]/).pop();
    if (lastNumber.includes('.')) return;      // only one dot per number
    if (lastNumber === '') {                   // "." at the start of a number becomes "0."
      display.value = current + '0.';
      return;
    }
  }

  display.value = current + val;
}

function clearDisplay() {
  if (busy) return;
  display.value = '';
  hasError = false;
  justCalculated = false;
}

function deleteLast() {
  if (busy) return;
  if (hasError || justCalculated) {
    clearDisplay();
    return;
  }
  display.value = display.value.slice(0, -1);
}

// Splits "-2+3*4" into ["-2", "+", "3", "*", "4"]. A "-" only counts as a sign at the very start.
function tokenize(expression) {
  return expression.match(/(?:^-)?\d*\.?\d+|[+\-*/]/g) || [];
}

// Sends ONE operation to the C# server and returns the number it calculated.
async function apply(a, symbol, b) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ a, b, operation: OPERATIONS[symbol] })
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Error');
  }
  return data.result;
}

async function calculate() {
  if (busy || hasError || justCalculated || !display.value) return;

  const tokens = tokenize(display.value);
  const valid =
    tokens.length % 2 === 1 &&
    tokens.every((t, i) => (i % 2 === 0 ? !OPERATORS.includes(t) : OPERATORS.includes(t)));
  if (!valid) {
    showError('Incomplete expression');
    return;
  }

  busy = true;
  try {
    // Pass 1: × and ÷ first (they bind tighter), left to right.
    const numbers = [Number(tokens[0])];
    const operators = [];
    for (let i = 1; i < tokens.length; i += 2) {
      const symbol = tokens[i];
      const next = Number(tokens[i + 1]);
      if (symbol === '*' || symbol === '/') {
        numbers[numbers.length - 1] = await apply(numbers[numbers.length - 1], symbol, next);
      } else {
        operators.push(symbol);
        numbers.push(next);
      }
    }

    // Pass 2: + and −, left to right.
    let result = numbers[0];
    for (let i = 0; i < operators.length; i++) {
      result = await apply(result, operators[i], numbers[i + 1]);
    }

    // Remove floating point noise such as 0.30000000000000004.
    display.value = String(parseFloat(Number(result).toPrecision(12)));
    justCalculated = true;
  } catch (e) {
    // TypeError = the server could not be reached at all
    showError(e instanceof TypeError ? "Can't reach the server" : e.message);
  } finally {
    busy = false;
  }
}