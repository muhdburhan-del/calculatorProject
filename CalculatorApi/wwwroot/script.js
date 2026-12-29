
const display = document.getElementById('display');
const errorMessage = document.getElementById('error-message');

const API_URL = '/api/calculator/calculate';

const OPERATIONS = {
  '+': 'add',
  '-': 'subtract',
  '*': 'multiply',
  '/': 'divide'
};

const OPERATORS = Object.keys(OPERATIONS);

let hasError = false;
let justCalculated = false;
let busy = false;

// Display errors separately from the calculator screen.
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.hidden = false;

  hasError = true;
  justCalculated = false;
}

// Clear previous errors.
function clearError() {
  if (hasError) {
    display.value = '';
    errorMessage.textContent = '';
    errorMessage.hidden = true;
    hasError = false;
  }
}

// Check whether the minus sign represents a negative number.
function isUnaryMinus(expression, index) {
  if (expression[index] !== '-') return false;

  if (index === 0) return true;

  return OPERATORS.includes(expression[index - 1]);
}

// Add numbers and operators.
function appendValue(val) {
  if (busy) return;

  clearError();

  const current = display.value;
  const last = current.slice(-1);
  const isOperator = OPERATORS.includes(val);

  // Start a new calculation after a result.
  if (justCalculated) {
    if (isOperator) {
      if (val === '-') {
        display.value = '';
      } else {
        display.value = current;
      }
    } else {
      display.value = '';
    }
  }

  justCalculated = false;

  const expression = display.value;
  const previous = expression.slice(-1);

  if (isOperator) {

    // Allow a negative number at the beginning.
    if (expression === '') {
      if (val === '-') {
        display.value = '-';
      }
      return;
    }

    // Allow negative numbers after another operator.
    if (val === '-') {
      if (OPERATORS.includes(previous)) {
        display.value += '-';
      } else {
        display.value += '-';
      }
      return;
    }

    // Do not allow other operators at the beginning.
    if (expression === '-') return;

    if (previous === '.') return;

    // Replace an existing operator, but preserve unary minus.
    if (OPERATORS.includes(previous)) {
      if (isUnaryMinus(expression, expression.length - 1)) {
        return;
      }

      display.value = expression.slice(0, -1) + val;
      return;
    }

    display.value += val;
    return;
  }

  // Decimal validation.
  if (val === '.') {
    const match = expression.match(/(?:^|[+\-*/])-?\d*\.?\d*$/);
    const currentNumber = match ? match[0] : '';

    if (currentNumber.includes('.')) return;

    if (
      currentNumber === '' ||
      currentNumber === '+' ||
      currentNumber === '-' ||
      currentNumber === '*' ||
      currentNumber === '/' ||
      currentNumber.endsWith('-') 
    ) {
      display.value += '0.';
      return;
    }
  }

  display.value += val;
}

// Clear everything.
function clearDisplay() {
  if (busy) return;

  display.value = '';
  errorMessage.textContent = '';
  errorMessage.hidden = true;

  hasError = false;
  justCalculated = false;
}

// Delete the last character.
function deleteLast() {
  if (busy) return;

  if (hasError || justCalculated) {
    clearDisplay();
    return;
  }

  display.value = display.value.slice(0, -1);
}

// Tokenize numbers, negative numbers and operators.
function tokenize(expression) {
  const tokens = [];
  const regex = /\d*\.?\d+|[+\-*/]/g;

  let match;

  while ((match = regex.exec(expression)) !== null) {
    const token = match[0];

    if (token === '-' && (
      tokens.length === 0 ||
      OPERATORS.includes(tokens[tokens.length - 1])
    )) {
      const next = expression.slice(regex.lastIndex);

      const numberMatch = next.match(/^\d*\.?\d+/);

      if (!numberMatch) {
        return [];
      }

      tokens.push(String(-Number(numberMatch[0])));
      regex.lastIndex += numberMatch[0].length;
      continue;
    }

    tokens.push(token);
  }

  return tokens;
}

// Send calculation requests to the C# backend.
async function apply(a, symbol, b) {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      a,
      b,
      operation: OPERATIONS[symbol]
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || 'Calculation failed');
  }

  if (
    typeof data.result !== 'number' ||
    !Number.isFinite(data.result)
  ) {
    throw new Error('Invalid result received from server');
  }

  return data.result;
}

// Main calculation function.
async function calculate() {
  if (busy || hasError || justCalculated || !display.value) return;

  const tokens = tokenize(display.value);

  const valid =
    tokens.length % 2 === 1 &&
    tokens.every((token, index) =>
      index % 2 === 0
        ? Number.isFinite(Number(token))
        : OPERATORS.includes(token)
    );

  if (!valid) {
    showError('Incomplete or invalid expression');
    return;
  }

  busy = true;

  try {
    // First pass: multiplication and division.
    const numbers = [Number(tokens[0])];
    const operators = [];

    for (let i = 1; i < tokens.length; i += 2) {
      const symbol = tokens[i];
      const next = Number(tokens[i + 1]);

      if (symbol === '*' || symbol === '/') {
        numbers[numbers.length - 1] =
          await apply(numbers[numbers.length - 1], symbol, next);
      } else {
        operators.push(symbol);
        numbers.push(next);
      }
    }

    // Second pass: addition and subtraction.
    let result = numbers[0];

    for (let i = 0; i < operators.length; i++) {
      result = await apply(
        result,
        operators[i],
        numbers[i + 1]
      );
    }

    display.value = String(
      parseFloat(Number(result).toPrecision(12))
    );

    justCalculated = true;

  } catch (error) {
    if (error instanceof TypeError) {
      showError("Can't reach the server");
    } else {
      showError(error.message);
    }

  } finally {
    busy = false;
  }
}
