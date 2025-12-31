import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearCalc, backspace, addDigit, addDot, addOp, equals } from "./calculator";

export default function App() {
  const dispatch = useDispatch();
  const { expression, result, error } = useSelector((s) => s);

  const displayValue = error ? error : (result !== null ? result : expression);

  function press(val) {
    if (val >= "0" && val <= "9") dispatch(addDigit(val));
    else if (val === ".") dispatch(addDot());
    else if (val === "+" || val === "-" || val === "*" || val === "/") dispatch(addOp(val));
    else if (val === "C") dispatch(clearCalc());
    else if (val === "BS") dispatch(backspace());
    else if (val === "=") dispatch(equals());
  }

  // keyboard support (basic)
  useEffect(() => {
    function onKeyDown(e) {
      const k = e.key;

      if (k >= "0" && k <= "9") press(k);
      else if (k === ".") press(".");
      else if (k === "+" || k === "-" || k === "*" || k === "/") press(k);
      else if (k === "Enter" || k === "=") {
        e.preventDefault();
        press("=");
      } else if (k === "Backspace") press("BS");
      else if (k === "Escape") press("C");
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="page">
      <div className="box">
        <h2 className="title">Basic Calculator</h2>
        <p className="sub">i made this with react + redux. it's basic ok 😭</p>

        <div className={"display " + (error ? "err" : "")}>
          {displayValue}
        </div>

        <div className="grid">
          <button className="btn danger" onClick={() => press("C")}>C</button>
          <button className="btn" onClick={() => press("BS")}>⌫</button>
          <button className="btn op" onClick={() => press("/")}>÷</button>
          <button className="btn op" onClick={() => press("*")}>×</button>

          <button className="btn" onClick={() => press("7")}>7</button>
          <button className="btn" onClick={() => press("8")}>8</button>
          <button className="btn" onClick={() => press("9")}>9</button>
          <button className="btn op" onClick={() => press("-")}>−</button>

          <button className="btn" onClick={() => press("4")}>4</button>
          <button className="btn" onClick={() => press("5")}>5</button>
          <button className="btn" onClick={() => press("6")}>6</button>
          <button className="btn op" onClick={() => press("+")}>+</button>

          <button className="btn" onClick={() => press("1")}>1</button>
          <button className="btn" onClick={() => press("2")}>2</button>
          <button className="btn" onClick={() => press("3")}>3</button>

          <button className="btn equal" onClick={() => press("=")}>=</button>

          <button className="btn zero" onClick={() => press("0")}>0</button>
          <button className="btn" onClick={() => press(".")}>.</button>
        </div>

        <p className="help">
          keyboard: 0-9, + - * /, enter, backspace, esc
        </p>
      </div>
    </div>
  );
}
