
using System;

class Calculator
{
    static void Main()
    {
        Console.WriteLine("========================");
        Console.WriteLine("    BURHAN CALCULATOR");
        Console.WriteLine("========================");

        Console.Write("Enter first number: ");
        double num1 = Convert.ToDouble(Console.ReadLine());

        Console.Write("Enter operator (+, -, *, /): ");
        string operation = Console.ReadLine()!;

        Console.Write("Enter second number: ");
        double num2 = Convert.ToDouble(Console.ReadLine());

        double result = 0;

        switch (operation)
        {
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
                if (num2 == 0)
                {
                    Console.WriteLine("Error: Cannot divide by zero.");
                    return;
                }

                result = num1 / num2;
                break;

            default:
                Console.WriteLine("Invalid operator!");
                return;
        }

        Console.WriteLine("------------------------");
        Console.WriteLine("Result: " + result);
        Console.WriteLine("------------------------");
    }
}
