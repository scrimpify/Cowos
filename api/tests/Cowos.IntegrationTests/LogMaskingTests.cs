using System.Globalization;
using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Cowos.SharedKernel.Jobs;
using Cowos.Worker;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

#pragma warning disable CA1848, CA2254 // the tests log whatever shape they need

namespace Cowos.IntegrationTests;

/// <summary>What logs must hide, and what an error must still say (NFR-OBS-01).</summary>
public sealed class LogMaskingTests(PostgresFixture postgres)
{
    private const string Secret = "test-origin-secret";

    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task The_shared_masking_cases_hold()
    {
        var cases = SharedCases();
        var text = cases.GetProperty("text").EnumerateArray().ToList();
        var properties = cases.GetProperty("properties").EnumerateArray().ToList();
        await using var seq = await FakeSeq.StartAsync();
        await using (var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: seq.Url))
        {
            var logger = api.Services.GetRequiredService<ILogger<LogMaskingTests>>();
            for (var i = 0; i < text.Count; i++)
            {
                logger.LogWarning("Text case {Case} {Value}", i, text[i].GetProperty("input").GetString());
            }

            for (var i = 0; i < properties.Count; i++)
            {
                var value = properties[i].GetProperty("value");
                object typed = value.ValueKind == JsonValueKind.Number ? value.GetInt64() : value.GetString()!;
                using (logger.BeginScope(new Dictionary<string, object> { [properties[i].GetProperty("name").GetString()!] = typed }))
                {
                    logger.LogWarning("Property case {Number}", i);
                }
            }

            logger.LogWarning("Done");
            await seq.WaitForAsync("Done", Cancel);
        }

        for (var i = 0; i < text.Count; i++)
        {
            var sent = seq.Events.Single(e => Is(e, "@mt", "Text case {Case} {Value}") && Is(e, "Case", Number(i)));
            sent.GetProperty("Value").GetString().Should().Be(text[i].GetProperty("expected").GetString());
        }

        for (var i = 0; i < properties.Count; i++)
        {
            var sent = seq.Events.Single(e => Is(e, "@mt", "Property case {Number}") && Is(e, "Number", Number(i)));
            sent.GetProperty(properties[i].GetProperty("name").GetString()!).ToString()
                .Should().Be(properties[i].GetProperty("expected").ToString());
        }
    }

    [Fact]
    public async Task Dictionary_keys_are_masked_without_losing_entries()
    {
        await using var seq = await FakeSeq.StartAsync();
        await using (var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: seq.Url))
        {
            var results = new Dictionary<string, int> { ["asha@example.com"] = 11, ["ravi@example.com"] = 22 };
            api.Services.GetRequiredService<ILogger<LogMaskingTests>>().LogWarning("Results {@ByEmail}", results);
            await seq.WaitForAsync("Results", Cancel);
        }

        seq.Raw.Should().NotContain("asha@").And.NotContain("ravi@");
        var sent = seq.Events.Single(e => Is(e, "@mt", "Results {@ByEmail}")).GetProperty("ByEmail");
        sent.EnumerateObject().Select(entry => entry.Value.GetInt32()).Should().BeEquivalentTo([11, 22]);
    }

    [Fact]
    public async Task An_unhandled_error_names_its_tenant_and_route()
    {
        await using var seq = await FakeSeq.StartAsync();
        var tenant = await postgres.SeedTenantAsync();
        await using (var api = new CowosApiFactory(postgres.ConnectionString, Secret, seqUrl: seq.Url))
        await using (var failing = api.WithWebHostBuilder(builder => builder.ConfigureTestServices(
            services => services.AddSingleton<ILookupNormalizer, FailingNormalizer>())))
        {
            using var client = failing.CreateClient();
            using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/sign-in")
            {
                Content = JsonContent.Create(new { email = "someone@example.com", password = "whatever-password" }),
            };
            request.Headers.Add("X-Cowos-Request", "1");
            request.Headers.Add("X-Cowos-Host", tenant.Hostname);
            request.Headers.Add("X-Cowos-Origin-Secret", Secret);

            (await client.SendAsync(request, Cancel)).StatusCode.Should().Be(HttpStatusCode.InternalServerError);
            await seq.WaitForAsync("responded", Cancel);
        }

        var errors = seq.Events.Where(e => Is(e, "@l", "Error")).ToList();
        errors.Should().HaveCountGreaterThanOrEqualTo(2, "the exception and the request are both logged");
        errors.Should().OnlyContain(e => Is(e, "TenantId", tenant.Id.ToString()));
        errors.Single(e => e.TryGetProperty("StatusCode", out _))
            .GetProperty("Route").GetString().Should().Be("/api/v1/auth/sign-in");
    }

    [Fact]
    public async Task A_failure_in_a_job_step_still_names_its_tenant_when_it_is_logged_outside()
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
            var logger = worker.Services.GetRequiredService<ILogger<LogMaskingTests>>();
            try
            {
                await worker.Services.GetRequiredService<TenantStep>().RunAsync(
                    tenant.Id, (_, _) => throw new InvalidOperationException("The step broke."), Cancel);
            }
            catch (InvalidOperationException error)
            {
                // As Hangfire does: wrapped, and after the step has ended.
                logger.LogError(new AggregateException("The job failed.", error), "Job failed");
            }

            await seq.WaitForAsync("Job failed", Cancel);
        }

        seq.Events.Single(e => Is(e, "@mt", "Job failed")).GetProperty("TenantId").GetString()
            .Should().Be(tenant.Id.ToString());
    }

    [Fact]
    public async Task A_seq_server_that_refuses_events_is_reported_on_standard_error()
    {
        var original = Console.Error;
        using var captured = new StringWriter(new StringBuilder(), CultureInfo.InvariantCulture);
        var safe = TextWriter.Synchronized(captured);
        Console.SetError(safe);
        try
        {
            await using var seq = await FakeSeq.StartAsync(status: 401);
            await using var api = new CowosApiFactory(postgres.ConnectionString, seqUrl: seq.Url);
            api.Services.GetRequiredService<ILogger<LogMaskingTests>>().LogWarning("Refused event");
            for (var attempt = 0; attempt < 150 && !captured.ToString().Contains("Unauthorized", StringComparison.Ordinal); attempt++)
            {
                await Task.Delay(100, Cancel);
            }
        }
        finally
        {
            Console.SetError(original);
        }

        captured.ToString().Should().Contain("Logging problem").And.Contain("Unauthorized");
    }

    private static string Number(int i) => i.ToString(CultureInfo.InvariantCulture);

    private static bool Is(JsonElement e, string name, string expected)
        => e.TryGetProperty(name, out var value) && value.ToString() == expected;

    private static JsonElement SharedCases()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (folder is not null && !File.Exists(Path.Combine(folder.FullName, "testdata", "masking-cases.json")))
        {
            folder = folder.Parent;
        }

        folder.Should().NotBeNull("testdata/masking-cases.json sits at the repository root");
        return JsonSerializer.Deserialize<JsonElement>(File.ReadAllText(Path.Combine(folder!.FullName, "testdata", "masking-cases.json")));
    }

    private sealed class FailingNormalizer : ILookupNormalizer
    {
        public string? NormalizeName(string? name) => throw new NotSupportedException("The normalizer broke.");

        public string? NormalizeEmail(string? email) => throw new NotSupportedException("The normalizer broke.");
    }
}
