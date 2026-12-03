
const result = document.getElementById("result");
const previous = document.getElementById("previous");
const buttons = document.querySelector(".buttons");

let expression = "";
let justCalculated = false;

function updateDisplay() {
    result.value = expression || "0";
}

function clearAll() {
    expression = "";
    previous.textContent = "";
    justCalculated = false;
    updateDisplay();
}

function deleteLast() {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
}

function addValue(value) {
    if (justCalculated) {
        if (!"+-*/".includes(value)) {
            expression = "";
        }
        justCalculated = false;
    }

    if (value === ".") {
        const currentNumber = expression.split(/[+\-*/]/).pop();

        if (currentNumber.includes(".")) return;

        if (!currentNumber) expression += "0";
    }

    if ("+-*/".includes(value)) {
        if (!expression && value !== "-") return;

        if (/[+\-*/]$/.test(expression)) {
            expression = expression.slice(0, -1);
        }
    }

    expression += value;
    updateDisplay();
}

function calculate() {
    if (!expression || /[+\-*/.]$/.test(expression)) return;

    try {
        const safeExpression = expression;

        // Only allow calculator characters.
        if (!/^[0-9+\-*/.() ]+$/.test(safeExpression)) {
            throw new Error("Invalid expression");
        }

        const answer = Function(
            '"use strict"; return (' + safeExpression + ')'
        )();

        if (!Number.isFinite(answer)) {
            throw new Error("Math error");
        }

        previous.textContent = safeExpression + " =";

        expression = String(
            Number.parseFloat(answer.toPrecision(12))
        );

        justCalculated = true;
        updateDisplay();

    } catch {
        result.value = "Error";
        expression = "";
        justCalculated = false;
    }
}

function percentage() {
    if (!expression) return;

    const match = expression.match(/(\d+\.?\d*)$/);

    if (!match) return;

    const value = Number(match[0]) / 100;

    expression = expression.slice(0, -match[0].length)
        + String(value);

    justCalculated = false;
    updateDisplay();
}

function changeSign() {
    if (!expression) return;

    const match = expression.match(/(\d+\.?\d*)$/);

    if (!match) return;

    const number = Number(match[0]);
    const changed = String(-number);

    expression = expression.slice(0, -match[0].length)
        + changed;

    justCalculated = false;
    updateDisplay();
}

// Button Click Events
buttons.addEventListener("click", function(event) {
    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const value = button.dataset.value;

    if (action === "clear") clearAll();
    else if (action === "delete") deleteLast();
    else if (action === "calculate") calculate();
    else if (action === "percent") percentage();
    else if (action === "sign") changeSign();
    else if (value !== undefined) addValue(value);
});

// Keyboard Support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        addValue(key);
    }
    else if ("+-*/".includes(key)) {
        addValue(key);
    }
    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    }
    else if (key === "Backspace") {
        deleteLast();
    }
    else if (key === "Escape") {
        clearAll();
    }
    else if (key === "%") {
        percentage();
    }
});

updateDisplay();
