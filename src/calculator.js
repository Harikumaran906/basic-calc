// this file is basically the "brain" of the calculator
// redux calls this function with actions and we update the state

function isOperator(ch) {
  return ch === "+" || ch === "-" || ch === "*" || ch === "/";
}

function precedence(op) {
  if (op === "*" || op === "/") return 2;
  if (op === "+" || op === "-") return 1;
  return 0;
}

// "12+3*4" -> ["12","+","3","*","4"]
// supports negative numbers: "-5+2" and "3*-2"
function tokenize(expr) {
  const tokens = [];
  let num = "";

  for (let i = 0; i < expr.length; i++) {
    const ch = expr[i];

    if (ch === " ") continue;

    if ((ch >= "0" && ch <= "9") || ch === ".") {
      num += ch;
      continue;
    }

    if (isOperator(ch)) {
      if (num !== "") {
        tokens.push(num);
        num = "";
      }

      // unary minus support
      const prev = tokens.length > 0 ? tokens[tokens.length - 1] : null;
      if (ch === "-" && (prev === null || isOperator(prev))) {
        num = "-";
        continue;
      }

      tokens.push(ch);
      continue;
    }

    throw new Error("Invalid character: " + ch);
  }

  if (num !== "") tokens.push(num);
  return tokens;
}

function infixToPostfix(tokens) {
  const output = [];
  const opStack = [];

  for (const t of tokens) {
    if (!isNaN(Number(t))) {
      output.push(t);
    } else if (isOperator(t)) {
      while (
        opStack.length > 0 &&
        isOperator(opStack[opStack.length - 1]) &&
        precedence(opStack[opStack.length - 1]) >= precedence(t)
      ) {
        output.push(opStack.pop());
      }
      opStack.push(t);
    } else {
      throw new Error("Bad token: " + t);
    }
  }

  while (opStack.length > 0) output.push(opStack.pop());
  return output;
}

function evalPostfix(postfix) {
  const stack = [];

  for (const t of postfix) {
    if (!isNaN(Number(t))) {
      stack.push(Number(t));
    } else if (isOperator(t)) {
      const b = stack.pop();
      const a = stack.pop();

      if (a === undefined || b === undefined) throw new Error("Math error");

      let res = 0;
      if (t === "+") res = a + b;
      if (t === "-") res = a - b;
      if (t === "*") res = a * b;
      if (t === "/") {
        if (b === 0) throw new Error("Division by zero");
        res = a / b;
      }

      stack.push(res);
    } else {
      throw new Error("Bad token: " + t);
    }
  }

  if (stack.length !== 1) throw new Error("Math error");
  return stack[0];
}

function safeEvalExpression(expr) {
  let cleaned = expr.trim();

  // remove trailing operators like "12+"
  while (cleaned.length > 0 && isOperator(cleaned[cleaned.length - 1])) {
    cleaned = cleaned.slice(0, -1);
  }

  if (cleaned === "") return "0";

  const tokens = tokenize(cleaned);
  const postfix = infixToPostfix(tokens);
  const result = evalPostfix(postfix);

  // simple rounding to avoid ugly floating issues
  const rounded = Number(result.toFixed(10));
  return String(rounded);
}

const initialState = {
  expression: "0", // what user typed
  result: null,    // last answer after =
  error: null,     // error message
};

export default function calculator(state = initialState, action) {
  switch (action.type) {
    case "CLEAR":
      return { ...initialState };

    case "BACKSPACE": {
      if (state.error) return { ...state, error: null, expression: "0", result: null };

      let exp = state.expression;

      // if result is showing, treat it like expression now
      if (state.result !== null) exp = state.result;

      if (exp.length <= 1) return { ...state, expression: "0", result: null, error: null };

      exp = exp.slice(0, -1);
      if (exp === "" || exp === "-") exp = "0";

      return { ...state, expression: exp, result: null, error: null };
    }

    case "ADD_DIGIT": {
      const digit = action.payload;

      if (state.error) {
        return { ...state, error: null, expression: digit, result: null };
      }

      if (state.result !== null) {
        return { ...state, expression: digit, result: null, error: null };
      }

      if (state.expression === "0") {
        return { ...state, expression: digit, error: null };
      }

      return { ...state, expression: state.expression + digit, error: null };
    }

    case "ADD_DOT": {
      if (state.error) return { ...state, error: null, expression: "0.", result: null };

      if (state.result !== null) {
        return { ...state, expression: "0.", result: null, error: null };
      }

      const exp = state.expression;

      // check last number part if it already has a dot
      let i = exp.length - 1;
      while (i >= 0 && !isOperator(exp[i])) i--;
      const lastNum = exp.slice(i + 1);

      if (lastNum.includes(".")) return state;

      if (isOperator(exp[exp.length - 1])) {
        return { ...state, expression: exp + "0.", error: null };
      }

      return { ...state, expression: exp + ".", error: null };
    }

    case "ADD_OP": {
      const op = action.payload;

      if (state.error) return state;

      let exp = state.expression;
      if (state.result !== null) exp = state.result;

      // replace operator if user clicks operators again and again
      if (isOperator(exp[exp.length - 1])) {
        exp = exp.slice(0, -1) + op;
        return { ...state, expression: exp, result: null, error: null };
      }

      return { ...state, expression: exp + op, result: null, error: null };
    }

    case "EQUALS": {
      if (state.error) return state;

      try {
        const ans = safeEvalExpression(state.expression);
        return { ...state, result: ans, error: null };
      } catch (e) {
        return { ...state, error: e.message || "Error", result: null };
      }
    }

    default:
      return state;
  }
}

// actions (simple)
export const clearCalc = () => ({ type: "CLEAR" });
export const backspace = () => ({ type: "BACKSPACE" });
export const addDigit = (d) => ({ type: "ADD_DIGIT", payload: d });
export const addDot = () => ({ type: "ADD_DOT" });
export const addOp = (op) => ({ type: "ADD_OP", payload: op });
export const equals = () => ({ type: "EQUALS" });
