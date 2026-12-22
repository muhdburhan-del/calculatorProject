using CalculatorApi.Models;

namespace CalculatorApi.Services;

public class CalculatorService : ICalculatorService
{
    public ResultStruct Calculate(CalculateRequest request)
    {
        if (request.A is null || request.B is null)
            throw new ArgumentException("Both 'a' and 'b' are required.");

        double a = request.A.Value;
        double b = request.B.Value;
        var operation = request.Operation.Trim().ToLowerInvariant();

        double result = operation switch
        {
            "add" => a + b,
            "subtract" => a - b,
            "multiply" => a * b,
            "divide" => b == 0
                ? throw new DivideByZeroException("Cannot divide by zero.")
                : a / b,
            _ => throw new ArgumentException(
                $"Unsupported operation '{request.Operation}'. Use add, subtract, multiply or divide.")
        };

        return new ResultStruct(a, b, operation, result);
    }
}