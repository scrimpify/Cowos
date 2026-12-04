using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using AwesomeAssertions;
using Cowos.Modules.Identity.Contracts;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Jobs;
using Cowos.SharedKernel.Tenancy;
using Cowos.Worker;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace Cowos.IntegrationTests;

/// <summary>Application logs go to Seq, structured and with personal data masked (NFR-OBS-01).</summary>
public sealed class LoggingTests(PostgresFixture postgres)
{
    private const string Password = "Correct-horse-7";

    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task A_request_reaches_seq_with_its_application_tenant_user_and_route()
    {
        await using var seq = await FakeSeq.StartAsync();
        var tenant = await postgres.SeedTenantAsync();
        var email = $"owner@{tenant.Slug}.test";
        Guid userId;
        await using (var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: seq.Url))
        {
            userId = await CreateUserAsync(api, tenant.Id, email);
            using var client = Client(api);
            using var signIn = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/sign-in")
            {
                Content = JsonContent.Create(new { email, password = Password }),
            };
            signIn.Headers.Add("X-Cowos-Request", "1");
            (await client.SendAsync(signIn, Cancel)).StatusCode.Should().Be(HttpStatusCode.NoContent);
            (await client.GetAsync(new Uri("/api/v1/auth/me", UriKind.Relative), Cancel)).EnsureSuccessStatusCode();
            (await client.GetAsync(new Uri("/healthz", UriKind.Relative), Cancel)).EnsureSuccessStatusCode();
            (await client.GetAsync(new Uri("/api/v1/status", UriKind.Relative), Cancel)).EnsureSuccessStatusCode();
            // The last request: once it has arrived, so has everything before it.
            await seq.WaitForAsync("/api/v1/status", Cancel);
        }

        var me = seq.Events.Single(e => Text(e, "RequestPath") == "/api/v1/auth/me" && e.TryGetProperty("StatusCode", out _));
        Text(me, "Application").Should().Be("cowos-api");
        Text(me, "Environment").Should().Be("Testing");
        Text(me, "TenantId").Should().Be(tenant.Id.ToString());
        Text(me, "UserId").Should().Be(userId.ToString());
        Text(me, "Route").Should().Be("/api/v1/auth/me");
        me.TryGetProperty("@tr", out _).Should().BeTrue("events of one request share a trace id");
        seq.Events.Should().NotContain(e => Text(e, "RequestPath") == "/healthz", "health checks would drown the log");
        seq.Raw.Should().NotContain(email).And.NotContain(Password);
    }

    [Fact]
    public async Task Personal_data_and_secrets_are_masked_before_they_leave_the_server()
    {
        await using var seq = await FakeSeq.StartAsync();
        await using (var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: seq.Url))
        {
            var logger = api.Services.GetRequiredService<ILogger<LoggingTests>>();
#pragma warning disable CA1848, CA2254 // the shapes a careless call could take
            logger.LogWarning("Code {Otp} for {Phone} and {Contact}", "482913", "+91 98765 43210", "asha@example.com");
            logger.LogWarning("Settings {Password} {ClientSecret} {RefreshToken}", "Hunter-2-hunter", "s3cr3t-value", "tok-12345");
            logger.LogWarning("Sent to {@Customer}", new { Name = "Asha", Email = "asha.k@example.com", Mobile = "9123456780" });
            logger.LogWarning($"Interpolated meera@example.com and 9988776655");
            logger.LogWarning("Header {Value} on {Url}", "Bearer abc.def.ghi", new Uri("https://x.test/cb?code=zzz-code-zzz"));
            logger.LogError(
                new InvalidOperationException("Email 'ravi@example.com' is taken; Password='db-pass-word'"),
                "Could not create the user");
#pragma warning restore CA1848, CA2254
            await seq.WaitForAsync("Could not create the user", Cancel);
        }

        seq.Raw.Should().Contain("Could not create the user").And.Contain("InvalidOperationException");
        foreach (var secret in new[]
        {
            "482913", "98765 43210", "asha@example.com", "Hunter-2-hunter", "s3cr3t-value", "tok-12345",
            "asha.k@example.com", "9123456780", "meera@example.com", "9988776655", "abc.def.ghi",
            "zzz-code-zzz", "ravi@example.com", "db-pass-word",
        })
        {
            seq.Raw.Should().NotContain(secret);
        }
    }

    [Fact]
    public async Task A_seq_server_that_is_down_does_not_affect_requests()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: "http://127.0.0.1:1");
        using var client = Client(api);

        (await client.GetAsync(new Uri("/api/v1/status", UriKind.Relative), Cancel)).StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task What_a_job_step_logs_names_its_tenant()
    {
        await using var seq = await FakeSeq.StartAsync();
        var tenant = await postgres.SeedTenantAsync();
        await using (var worker = WorkerHost.Build(
        [
            $"--ConnectionStrings:Cowos={postgres.ConnectionString}",
            $"--Cowos:Seq:ServerUrl={seq.Url}",
            "--urls=http://127.0.0.1:0",
            "--environment=Testing",
        ]))
        {
            await worker.Services.GetRequiredService<TenantStep>().RunAsync(
                tenant.Id,
                (services, _) =>
                {
#pragma warning disable CA1848
                    services.GetRequiredService<ILogger<LoggingTests>>().LogInformation("Step ran");
#pragma warning restore CA1848
                    return Task.CompletedTask;
                },
                Cancel);
        }

        var step = seq.Events.Single(e => Text(e, "@mt") == "Step ran");
        Text(step, "Application").Should().Be("cowos-worker");
        Text(step, "TenantId").Should().Be(tenant.Id.ToString());
    }

    private static string? Text(JsonElement e, string name)
        => e.TryGetProperty(name, out var value) ? value.ToString() : null;

    private static HttpClient Client(CowosApiFactory api)
        => api.CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });

    private static async Task<Guid> CreateUserAsync(CowosApiFactory api, Guid tenantId, string email)
    {
        await using var scope = api.Services.CreateAsyncScope();
        scope.ServiceProvider.GetRequiredService<TenantContext>().Use(tenantId);
        var session = scope.ServiceProvider.GetRequiredService<TenantDbSession>();
        await session.BeginAsync(Cancel);
        var id = await scope.ServiceProvider.GetRequiredService<ITenantUsers>()
            .CreateAsync(new NewTenantUser(email, "Asha", Password, TenantRole.Owner), Cancel);
        await session.CommitAsync(Cancel);
        return id;
    }
}
