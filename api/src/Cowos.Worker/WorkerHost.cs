using Cowos.Composition;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Health;
using Cowos.SharedKernel.Jobs;
using Cowos.SharedKernel.Logging;
using Hangfire;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Npgsql;

namespace Cowos.Worker;

/// <summary>The background job process (D13, 08 §12). It serves only health checks over HTTP.</summary>
public static class WorkerHost
{
    public static Task Main(string[] args) => Build(args).RunAsync();

    public static WebApplication Build(string[] args)
    {
        var builder = WebApplication.CreateBuilder(args);

        foreach (var module in ModuleCatalog.All)
        {
            module.AddServices(builder.Services, builder.Configuration);
        }

        builder.Services.AddSingleton(sp => NpgsqlDataSource.Create(
            sp.GetRequiredService<IConfiguration>().GetConnectionString("Cowos")
            ?? throw new InvalidOperationException("ConnectionStrings:Cowos is not set.")));
        builder.Services.AddCowosLogging("cowos-worker");
        builder.Services.AddTenantData();
        builder.Services.AddCowosJobStorage();

        var name = new JobServerName($"cowos-worker-{Guid.NewGuid():N}");
        builder.Services.AddSingleton(name);
        var workers = builder.Configuration.GetValue("Cowos:Jobs:WorkerCount", 4);
        // A stopping worker lets running jobs finish before it asks them to cancel (08 §15).
        // deploy.sh waits longer than these before it kills the container.
        builder.Services.AddHangfireServer(options =>
        {
            options.ServerName = name.Value;
            options.WorkerCount = workers;
            options.StopTimeout = TimeSpan.FromSeconds(25);
            options.ShutdownTimeout = TimeSpan.FromSeconds(30);
        });
        builder.Services.Configure<HostOptions>(options => options.ShutdownTimeout = TimeSpan.FromSeconds(35));

        builder.Services.AddHealthChecks()
            .AddCheck<DatabaseHealthCheck>("database", tags: ["ready"])
            .AddCheck<JobServerHealthCheck>("jobs", tags: ["ready"]);

        var app = builder.Build();
        app.MapHealthChecks("/healthz", new HealthCheckOptions { Predicate = _ => false });
        app.MapHealthChecks("/readyz", new HealthCheckOptions { Predicate = check => check.Tags.Contains("ready") });
        return app;
    }
}
