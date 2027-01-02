
using System.Diagnostics;
using CalculatorApi.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddScoped<ICalculatorService, CalculatorService>();

var app = builder.Build();

// Log incoming calculator API requests
app.Use(async (context, next) =>
{
    // Only monitor API requests
    if (!context.Request.Path.StartsWithSegments("/api"))
    {
        await next();
        return;
    }

    var stopwatch = Stopwatch.StartNew();

    try
    {
        await next();
    }
    catch (Exception ex)
    {
        app.Logger.LogError(
            ex,
            "API request failed: {Method} {Path}",
            context.Request.Method,
            context.Request.Path
        );

        throw;
    }
    finally
    {
        stopwatch.Stop();

        app.Logger.LogInformation(
            "API Request: {Method} {Path} | Status: {StatusCode} | Time: {ElapsedMilliseconds}ms",
            context.Request.Method,
            context.Request.Path,
            context.Response.StatusCode,
            stopwatch.ElapsedMilliseconds
        );
    }
});

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseDefaultFiles();
app.UseStaticFiles();

app.UseHttpsRedirection();

app.MapControllers();

app.Run();
