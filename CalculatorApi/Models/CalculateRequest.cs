using System.ComponentModel.DataAnnotations;

namespace CalculatorApi.Models;

public class CalculateRequest
{
    [Required]
    public double? A { get; set; }

    [Required]
    public double? B { get; set; }

    /// <summary>
    /// One of: add, subtract, multiply, divide
    /// </summary>
    [Required]
    public string Operation { get; set; } = string.Empty;
}