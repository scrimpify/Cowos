using System.Reflection;
using Cowos.Api.Tenancy;
using Cowos.Composition;
using Cowos.Modules.Identity;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Health;
using Cowos.SharedKernel.Logging;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Npgsql;

var builder = WebApplication.CreateBuilder(args);

foreach (var module in ModuleCatalog.All)
{
    module.AddServices(builder.Services, builder.Configuration);
    module.AddWebServices(builder.Services, builder.Configuration);
}

// Resolved on first use, so the build-time OpenAPI generator can start the app without a database.
builder.Services.AddSingleton(sp => NpgsqlDataSource.Create(
    sp.GetRequiredService<IConfiguration>().GetConnectionString("Cowos")
    ?? throw new InvalidOperationException("ConnectionStrings:Cowos is not set.")));

builder.Services.AddCowosLogging("cowos-api");
builder.Services.AddTenantData();
// Deny by default (NFR-SEC-01): an endpoint is public only if it says AllowAnonymous.
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());
builder.Services.AddProblemDetails();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddCheck<DatabaseHealthCheck>("database", tags: ["ready"]);

var app = builder.Build();

// "migrate" applies every module's migrations as the schema owner, then exits (08 §15).
if (args is ["migrate"])
{
    await SchemaMigrator.MigrateAsync(
        app.Services.GetServices<ModuleSchema>(),
        app.Configuration.GetConnectionString("CowosOwner")
            ?? throw new InvalidOperationException("ConnectionStrings:CowosOwner is not set."),
        app.Configuration["Cowos:AppRolePassword"]);
    // Sends what is still waiting to be logged.
    await app.DisposeAsync();
    return;
}

// First, so that it sees how every request ended.
app.UseCowosRequestLogging();
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseMiddleware<HostTenantMiddleware>();
IdentityModule.UsePublicOpenIdAddress(app);
app.UseAuthentication();
app.UseMiddleware<PrincipalTenantMiddleware>();
app.UseCowosLogContext();
app.UseAuthorization();

// Liveness: the process answers. Readiness: it can reach PostgreSQL.
app.MapHealthChecks("/healthz", new HealthCheckOptions { Predicate = _ => false }).AllowAnonymous();
app.MapHealthChecks("/readyz", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") }).AllowAnonymous();

app.MapOpenApi("/api/openapi/{documentName}.json").AllowAnonymous();
IdentityModule.MapOpenIdConnect(app);

var api = app.MapGroup("/api/v1");
api.MapGet("/status", () => new StatusResponse("cowos-api", ApiVersion.Current))
    .AllowAnonymous()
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
