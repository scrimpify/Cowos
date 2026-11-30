using System.Reflection;
using Cowos.Api;
using Cowos.Api.Health;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);

foreach (var module in ModuleCatalog.All)
{
    module.AddServices(builder.Services, builder.Configuration);
}

// Resolved on first use, so the build-time OpenAPI generator can start the app without a database.
builder.Services.AddSingleton(sp => NpgsqlDataSource.Create(
    sp.GetRequiredService<IConfiguration>().GetConnectionString("Cowos")
    ?? throw new InvalidOperationException("ConnectionStrings:Cowos is not set.")));

builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database", tags: ["ready"]);

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();

// Liveness: the process answers. Readiness: it can reach PostgreSQL.
app.MapHealthChecks("/healthz", new HealthCheckOptions { Predicate = _ => false });
app.MapHealthChecks("/readyz", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") });

app.MapOpenApi("/api/openapi/{documentName}.json");

var api = app.MapGroup("/api/v1");
api.MapGet("/status", () => new StatusResponse("cowos-api", ApiVersion.Current))
    .WithName("GetStatus")
    .WithSummary("Which API build is running.");

foreach (var module in ModuleCatalog.All)
{
    module.MapEndpoints(api);
}

app.Run();

/// <summary>The running API build.</summary>
internal sealed record StatusResponse(string Service, string Version);

internal static class ApiVersion
{
    public static string Current { get; } =
        typeof(ApiVersion).Assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion ?? "unknown";
}

/// <summary>Exposed for WebApplicationFactory in Cowos.IntegrationTests.</summary>
public partial class Program;
