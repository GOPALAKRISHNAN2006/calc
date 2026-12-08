const http = require("node:http");

const port = Number(process.env.PORT) || 3000;

const page = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Simple Calculator</title>
  <style>
    * { box-sizing: border-box; }
    body {
      min-height: 100vh;
      margin: 0;
      display: grid;
      place-items: center;
      background: #eef2f7;
      color: #172033;
      font: 16px system-ui, sans-serif;
    }
    .calculator {
      width: min(100% - 32px, 340px);
      padding: 20px;
      border-radius: 18px;
      background: white;
      box-shadow: 0 16px 40px #17203320;
    }
    #display {
      width: 100%;
      height: 76px;
      margin-bottom: 14px;
      padding: 12px;
      border: 0;
      border-radius: 10px;
      background: #f3f5f9;
      color: inherit;
      font: 2rem ui-monospace, monospace;
      text-align: right;
    }
    .keys {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
    }
    button {
      min-height: 58px;
      border: 0;
      border-radius: 10px;
      background: #edf0f5;
      color: inherit;
      font: 600 1.15rem system-ui, sans-serif;
      cursor: pointer;
    }
    button:hover { filter: brightness(.96); }
    button:active { transform: scale(.97); }
    .operator { background: #e3eaff; color: #244eb5; }
    .clear { background: #ffe8e8; color: #b42318; }
    .equals { background: #315fe8; color: white; }
  </style>
</head>
<body>
  <main class="calculator" aria-label="Calculator">
    <input id="display" aria-label="Display" value="0" readonly>
    <div class="keys">
      <button class="clear" data-action="clear">AC</button>
      <button class="operator" data-action="delete">DEL</button>
      <button class="operator" data-value="/">÷</button>
      <button class="operator" data-value="*">×</button>
      <button data-value="7">7</button><button data-value="8">8</button>
      <button data-value="9">9</button><button class="operator" data-value="-">−</button>
      <button data-value="4">4</button><button data-value="5">5</button>
      <button data-value="6">6</button><button class="operator" data-value="+">+</button>
      <button data-value="1">1</button><button data-value="2">2</button>
      <button data-value="3">3</button><button class="equals" data-action="equals">=</button>
      <button data-value="0">0</button><button data-value=".">.</button>
      <button data-action="sign">+/−</button><button data-action="clear">C</button>
    </div>
  </main>
  <script>
    const display = document.querySelector("#display");
    let current = "0";
    let stored = null;
    let operator = null;
    let replaceCurrent = false;

    function render() {
      display.value = current;
    }

    function calculate() {
      if (operator === null || stored === null) return;
      const left = Number(stored);
      const right = Number(current);
      let result;
      if (operator === "+") result = left + right;
      else if (operator === "-") result = left - right;
      else if (operator === "*") result = left * right;
      else if (operator === "/") {
        if (right === 0) {
          current = "Cannot divide by zero";
          stored = null;
          operator = null;
          replaceCurrent = true;
          render();
          return;
        }
        result = left / right;
      }
      current = String(Number(result.toPrecision(12)));
      stored = null;
      operator = null;
      replaceCurrent = true;
    }

    function inputValue(value) {
      if (/^[0-9.]$/.test(value)) {
        if (replaceCurrent || current === "Cannot divide by zero") {
          current = value === "." ? "0." : value;
          replaceCurrent = false;
        } else if (value !== "." || !current.includes(".")) {
          current = current === "0" && value !== "." ? value : current + value;
        }
      } else if (/^[+*/-]$/.test(value)) {
        if (operator && !replaceCurrent) calculate();
        stored = current;
        operator = value;
        replaceCurrent = true;
      }
      render();
    }

    function activate(action) {
      if (action === "clear") {
        current = "0";
        stored = null;
        operator = null;
        replaceCurrent = false;
      } else if (action === "delete") {
        if (replaceCurrent || current === "Cannot divide by zero") {
          current = "0";
          replaceCurrent = false;
        } else {
          current = current.length > 1 ? current.slice(0, -1) : "0";
          if (current === "-") current = "0";
        }
      } else if (action === "sign" && current !== "0" && current !== "Cannot divide by zero") {
        current = String(-Number(current));
      } else if (action === "equals") {
        calculate();
      }
      render();
    }

    document.querySelector(".keys").addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      if (button.dataset.value !== undefined) inputValue(button.dataset.value);
      else activate(button.dataset.action);
    });

    document.addEventListener("keydown", (event) => {
      if (/^[0-9.]$/.test(event.key)) inputValue(event.key);
      else if (/^[+*/-]$/.test(event.key)) inputValue(event.key);
      else if (event.key === "Enter" || event.key === "=") activate("equals");
      else if (event.key === "Backspace") activate("delete");
      else if (event.key === "Escape") activate("clear");
    });
  </script>
</body>
</html>`;

const server = http.createServer((request, response) => {
  if (request.method !== "GET" || (request.url !== "/" && request.url !== "/favicon.ico")) {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
    return;
  }

  if (request.url === "/favicon.ico") {
    response.writeHead(204);
    response.end();
    return;
  }

  response.writeHead(200, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(page),
  });
  response.end(page);
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Calculator is running at http://localhost:${port}`);
});
