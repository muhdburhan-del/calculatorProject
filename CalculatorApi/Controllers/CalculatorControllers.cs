using CalculatorApi.Models;
using CalculatorApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace CalculatorApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CalculatorController : ControllerBase
{
    private readonly ICalculatorService _calculator;

    public CalculatorController(ICalculatorService calculator)
    {
        _calculator = calculator;
    }

    [HttpPost("calculate")]
    [ProducesResponseType(typeof(ResultStruct), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public ActionResult<ResultStruct> Calculate([FromBody] CalculateRequest request)
    {
        try
        {
            return Ok(_calculator.Calculate(request));
        }
        catch (Exception ex) when (ex is ArgumentException or DivideByZeroException)
        {
            return BadRequest(new { error = ex.Message });
        }
    }
}