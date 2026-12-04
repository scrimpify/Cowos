using System.Net;
using System.Net.Http.Json;
using AwesomeAssertions;

namespace Cowos.IntegrationTests;

/// <summary>The tenant comes from the verified host, never from the client (08 §6).</summary>
public sealed class HostTenantTests(PostgresFixture postgres)
{
    private const string Secret = "test-origin-secret";
    private static readonly Uri PublicTenant = new("/api/v1/public/tenant", UriKind.Relative);

    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task Each_verified_host_gets_its_own_tenant()
    {
        var a = await postgres.SeedTenantAsync();
        var b = await postgres.SeedTenantAsync();
        await using var api = new CowosApiFactory(postgres.ConnectionString, Secret);

        foreach (var tenant in new[] { a, b, a })
        {
            using var response = await GetAsync(api, tenant.Hostname.ToUpperInvariant(), Secret);

            response.StatusCode.Should().Be(HttpStatusCode.OK);
            (await response.Content.ReadFromJsonAsync<TenantDto>(Cancel))!.Slug.Should().Be(tenant.Slug);
        }
    }

    [Theory]
    [InlineData(null)]
    [InlineData("wrong-secret")]
    public async Task A_host_header_without_the_origin_secret_is_ignored(string? secret)
    {
        var a = await postgres.SeedTenantAsync();
        await using var api = new CowosApiFactory(postgres.ConnectionString, Secret);

        using var response = await GetAsync(api, a.Hostname, secret);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task No_host_is_trusted_when_no_secret_is_configured()
    {
        var a = await postgres.SeedTenantAsync();
        await using var api = new CowosApiFactory(postgres.ConnectionString);

        using var response = await GetAsync(api, a.Hostname, "");

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task An_unknown_host_has_no_tenant()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString, Secret);

        using var response = await GetAsync(api, "nobody.cowos.test", Secret);

        response.StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    private static async Task<HttpResponseMessage> GetAsync(CowosApiFactory api, string host, string? secret)
    {
        using var client = api.CreateClient();
        using var request = new HttpRequestMessage(HttpMethod.Get, PublicTenant);
        request.Headers.Add("X-Cowos-Host", host);
        if (secret is not null)
        {
            request.Headers.TryAddWithoutValidation("X-Cowos-Origin-Secret", secret);
        }

        return await client.SendAsync(request, Cancel);
    }

    private sealed record TenantDto(string Slug, string BrandName);
}
