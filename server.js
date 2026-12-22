const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

// Test server
app.get("/", (req, res) => {
    res.send("Calculator Server is Running!");
});

// Perform calculations
app.post("/calculate", (req, res) => {
    const { num1, num2, operator } = req.body || {};
    let result;

    if (
        typeof num1 !== "number" ||
        typeof num2 !== "number" ||
        !Number.isFinite(num1) ||
        !Number.isFinite(num2)
    ) {
        return res.status(400).json({
            error: "Invalid numbers"
        });
    }

    switch (operator) {
        case "+":
            result = num1 + num2;
            break;
        case "-":
            result = num1 - num2;
            break;
        case "*":
            result = num1 * num2;
            break;
        case "/":
            if (num2 === 0) {
                return res.status(400).json({
                    error: "Cannot divide by zero"
                });
            }
            result = num1 / num2;
            break;
        default:
            return res.status(400).json({
                error: "Invalid operator"
            });
    }

    if (!Number.isFinite(result)) {
        return res.status(400).json({
            error: "Invalid calculation"
        });
    }

    res.json({ result });
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});