using Hangfire;
using Microsoft.Extensions.Diagnostics.HealthChecks;
using Npgsql;

namespace Cowos.Worker;

/// <summary>This process's job server, recognised by its name.</summary>
internal sealed record JobServerName(string Value);

/// <summary>Ready only when this process's own job server has reported in recently.</summary>
internal sealed class JobServerHealthCheck(JobStorage storage, JobServerName name) : IHealthCheck
{
    public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
    {
        try
        {
            var alive = storage.GetMonitoringApi().Servers().Any(server =>
                server.Name.StartsWith(name.Value, StringComparison.OrdinalIgnoreCase)
                && server.Heartbeat > DateTime.UtcNow.AddMinutes(-2));
            return Task.FromResult(alive
                ? HealthCheckResult.Healthy()
                : HealthCheckResult.Unhealthy("The job server has not reported in."));
        }
        catch (NpgsqlException ex)
        {
            return Task.FromResult(HealthCheckResult.Unhealthy("The job storage is not reachable.", ex));
        }
    }
}
