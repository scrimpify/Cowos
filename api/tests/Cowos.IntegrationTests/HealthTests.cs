using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;

namespace Cowos.IntegrationTests;

/// <summary>The deploy health check (08 §15) depends on these answers.</summary>
public sealed class HealthTests(PostgresFixture postgres)
{
    [Fact]
    public async Task Api_is_ready_when_PostgreSQL_answers()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        using var client = api.CreateClient();

        var live = await client.GetAsync(new Uri("/healthz", UriKind.Relative), TestContext.Current.CancellationToken);
        var ready = await client.GetAsync(new Uri("/readyz", UriKind.Relative), TestContext.Current.CancellationToken);

        live.StatusCode.Should().Be(HttpStatusCode.OK);
        ready.StatusCode.Should().Be(HttpStatusCode.OK);
    }

    [Fact]
    public async Task Api_is_live_but_not_ready_when_PostgreSQL_is_unreachable()
    {
        await using var api = new CowosApiFactory("Host=127.0.0.1;Port=1;Database=none;Username=none;Password=none;Timeout=2");
        using var client = api.CreateClient();

        var live = await client.GetAsync(new Uri("/healthz", UriKind.Relative), TestContext.Current.CancellationToken);
        var ready = await client.GetAsync(new Uri("/readyz", UriKind.Relative), TestContext.Current.CancellationToken);

        live.StatusCode.Should().Be(HttpStatusCode.OK);
        ready.StatusCode.Should().Be(HttpStatusCode.ServiceUnavailable);
    }

    [Fact]
    public async Task Status_endpoint_names_the_service()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        using var client = api.CreateClient();

        var status = await client.GetFromJsonAsync<StatusDto>(new Uri("/api/v1/status", UriKind.Relative), TestContext.Current.CancellationToken);

        status!.Service.Should().Be("cowos-api");
        status.Version.Should().NotBeNullOrWhiteSpace();
    }

    private sealed record StatusDto(string Service, string Version);
}
