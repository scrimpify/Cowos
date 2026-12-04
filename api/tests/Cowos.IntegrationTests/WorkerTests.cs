using System.Net;
using AwesomeAssertions;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Jobs;
using Cowos.Worker;
using Hangfire;
using Hangfire.States;
using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Cowos.IntegrationTests;

/// <summary>The worker runs jobs as the application role, one tenant per step (D13, 08 §12).</summary>
public sealed class WorkerTests(PostgresFixture postgres)
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task The_worker_becomes_ready()
    {
        await using var worker = await StartWorkerAsync();
        using var client = new HttpClient { BaseAddress = new Uri(worker.Urls.First()) };

        var status = HttpStatusCode.ServiceUnavailable;
        for (var attempt = 0; attempt < 100 && status != HttpStatusCode.OK; attempt++)
        {
            status = (await client.GetAsync(new Uri("/readyz", UriKind.Relative), Cancel)).StatusCode;
            await Task.Delay(100, Cancel);
        }

        status.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task A_job_step_changes_only_its_own_tenant()
    {
        var a = await postgres.SeedTenantAsync();
        var b = await postgres.SeedTenantAsync();
        await using var worker = await StartWorkerAsync();

        var job = Jobs(worker).Enqueue<DegradeDomainsJob>(j => j.RunAsync(a.Id, false, CancellationToken.None));

        (await FinalStateAsync(worker, job)).Should().Be(SucceededState.StateName);
        (await DomainStatusAsync(a.Id)).Should().Be("Degraded");
        (await DomainStatusAsync(b.Id)).Should().Be("Active");
    }

    [Fact]
    public async Task A_failed_job_step_changes_nothing()
    {
        var a = await postgres.SeedTenantAsync();
        await using var worker = await StartWorkerAsync();

        var job = Jobs(worker).Enqueue<DegradeDomainsJob>(j => j.RunAsync(a.Id, true, CancellationToken.None));

        (await FinalStateAsync(worker, job)).Should().Be(FailedState.StateName);
        (await DomainStatusAsync(a.Id)).Should().Be("Active");
    }

    private async Task<WebApplication> StartWorkerAsync()
    {
        var worker = WorkerHost.Build(
        [
            $"--ConnectionStrings:Cowos={postgres.ConnectionString}",
            "--urls=http://127.0.0.1:0",
            "--environment=Development",
            // No Seq runs beside the tests.
            "--Cowos:Seq:ServerUrl=",
        ]);
        await worker.StartAsync(Cancel);
        return worker;
    }

    private static IBackgroundJobClient Jobs(WebApplication worker) => worker.Services.GetRequiredService<IBackgroundJobClient>();

    private static async Task<string?> FinalStateAsync(WebApplication worker, string job)
    {
        var storage = worker.Services.GetRequiredService<JobStorage>();
        string? state = null;
        for (var attempt = 0; attempt < 300; attempt++)
        {
            using (var connection = storage.GetConnection())
            {
                state = connection.GetStateData(job)?.Name;
            }

            if (state == SucceededState.StateName || state == FailedState.StateName)
            {
                break;
            }

            await Task.Delay(100, Cancel);
        }

        return state;
    }

    private async Task<string> DomainStatusAsync(Guid tenantId)
    {
        await using var connection = new NpgsqlConnection(postgres.OwnerConnectionString);
        await connection.OpenAsync(Cancel);
        await using var command = new NpgsqlCommand("SELECT status FROM domain WHERE tenant_id = @id", connection);
        command.Parameters.AddWithValue("id", tenantId);
        return (string)(await command.ExecuteScalarAsync(Cancel))!;
    }
}

/// <summary>A job for these tests: its update names no tenant, so only isolation limits it.</summary>
public sealed class DegradeDomainsJob(TenantStep step)
{
    [AutomaticRetry(Attempts = 0)]
    public Task RunAsync(Guid tenantId, bool fail, CancellationToken cancellationToken)
        => step.RunAsync(
            tenantId,
            async (services, cancel) =>
            {
                var session = services.GetRequiredService<TenantDbSession>();
                await using var command = new NpgsqlCommand("UPDATE domain SET status = 'Degraded'", session.Connection);
                await command.ExecuteNonQueryAsync(cancel);
                if (fail)
                {
                    throw new InvalidOperationException("The step fails after its update.");
                }
            },
            cancellationToken);
}
