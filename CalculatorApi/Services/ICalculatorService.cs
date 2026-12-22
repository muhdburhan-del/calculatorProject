using CalculatorApi.Models;

namespace CalculatorApi.Services;

public interface ICalculatorService
{
    ResultStruct Calculate(CalculateRequest request);
}