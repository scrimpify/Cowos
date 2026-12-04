using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using AwesomeAssertions;
using Cowos.Modules.Identity.Contracts;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using OpenIddict.Abstractions;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace Cowos.IntegrationTests;

/// <summary>Tenant user sign-in, the session cookie and the OIDC server (D14, 08 §13).</summary>
public sealed class AuthTests(PostgresFixture postgres)
{
    private const string Password = "Correct-horse-7";
    private const string Secret = "test-origin-secret";
    private static readonly Uri MeUri = new("/api/v1/auth/me", UriKind.Relative);

    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task A_protected_endpoint_refuses_a_request_without_a_session()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        using var client = Client(api);

        (await client.GetAsync(MeUri, Cancel)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task A_signed_in_user_sees_themself_and_their_tenant()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var a = await SeedUserAsync(api);
        var b = await SeedUserAsync(api);
        using var clientA = Client(api);
        using var clientB = Client(api);

        using var signIn = await SignInAsync(clientA, a.Email.ToUpperInvariant(), Password);
        (await SignInAsync(clientB, b.Email, Password)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        signIn.StatusCode.Should().Be(HttpStatusCode.NoContent);
        signIn.Headers.GetValues("Set-Cookie").Single().Should()
            .StartWith("__Host-cowos-admin=").And.Contain("secure").And.Contain("httponly").And.Contain("samesite=lax");
        (await clientA.GetFromJsonAsync<Me>(MeUri, Cancel)).Should().BeEquivalentTo(new Me(a.Id, a.TenantId, a.Email, "Owner"));
        (await clientB.GetFromJsonAsync<Me>(MeUri, Cancel))!.TenantId.Should().Be(b.TenantId);
    }

    [Fact]
    public async Task Wrong_password_and_unknown_email_get_the_same_answer()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var user = await SeedUserAsync(api);
        using var client = Client(api);

        (await SignInAsync(client, user.Email, "wrong-password")).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await SignInAsync(client, "nobody@cowos.test", Password)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Five_failures_lock_the_account_even_when_sent_together()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var user = await SeedUserAsync(api);
        using var client = Client(api);

        await Task.WhenAll(Enumerable.Range(0, 5).Select(_ => SignInAsync(client, user.Email, "wrong-password")));

        (await SignInAsync(client, user.Email, Password)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Deactivating_a_user_ends_their_session()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var user = await SeedUserAsync(api);
        using var client = Client(api);
        await SignInAsync(client, user.Email, Password);

        await ExecuteAsOwnerAsync($"UPDATE tenant_user SET is_active = false WHERE id = '{user.Id}'");

        (await client.GetAsync(MeUri, Cancel)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);
    }

    [Fact]
    public async Task Sign_in_without_the_request_header_is_refused()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var user = await SeedUserAsync(api);
        using var client = Client(api);

        var response = await client.PostAsJsonAsync("/api/v1/auth/sign-in", new { user.Email, Password }, Cancel);

        response.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        response.Headers.Contains("Set-Cookie").Should().BeFalse();
    }

    [Fact]
    public async Task A_session_is_refused_on_another_tenants_host()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString, Secret);
        var user = await SeedUserAsync(api);
        var other = await postgres.SeedTenantAsync();
        using var client = Client(api);
        await SignInAsync(client, user.Email, Password);

        using var request = new HttpRequestMessage(HttpMethod.Get, MeUri);
        request.Headers.Add("X-Cowos-Host", other.Hostname);
        request.Headers.Add("X-Cowos-Origin-Secret", Secret);

        (await client.SendAsync(request, Cancel)).StatusCode.Should().Be(HttpStatusCode.Forbidden);
    }

    [Fact]
    public async Task A_session_does_not_let_another_tenants_user_sign_in_on_this_host()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString, Secret);
        var a = await SeedUserAsync(api);
        var b = await SeedUserAsync(api);
        using var client = Client(api);
        client.DefaultRequestHeaders.Add("X-Cowos-Host", a.Hostname);
        client.DefaultRequestHeaders.Add("X-Cowos-Origin-Secret", Secret);
        (await SignInAsync(client, a.Email, Password)).StatusCode.Should().Be(HttpStatusCode.NoContent);

        using var other = await SignInAsync(client, b.Email, Password);

        other.StatusCode.Should().Be(HttpStatusCode.Unauthorized);
        (await client.GetFromJsonAsync<Me>(MeUri, Cancel))!.TenantId.Should().Be(a.TenantId);
    }

    [Theory]
    [InlineData("o'brien")]
    [InlineData("zoë.d&co")]
    public async Task An_email_with_punctuation_or_accents_can_have_an_account(string name)
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var tenant = await postgres.SeedTenantAsync();
        var email = $"{name}@{tenant.Slug}.test";
        await CreateUserAsync(api, tenant.Id, email);
        using var client = Client(api);

        (await SignInAsync(client, email, Password)).StatusCode.Should().Be(HttpStatusCode.NoContent);
    }

    [Fact]
    public async Task An_email_used_by_another_tenant_is_refused_and_the_transaction_stays_usable()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var existing = await SeedUserAsync(api);
        var tenant = await postgres.SeedTenantAsync();
        await using var scope = api.Services.CreateAsyncScope();
        scope.ServiceProvider.GetRequiredService<TenantContext>().Use(tenant.Id);
        var session = scope.ServiceProvider.GetRequiredService<TenantDbSession>();
        await session.BeginAsync(Cancel);
        var users = scope.ServiceProvider.GetRequiredService<ITenantUsers>();

        var create = () => users.CreateAsync(new NewTenantUser(existing.Email, "Ben", Password, TenantRole.Owner), Cancel);

        await create.Should().ThrowExactlyAsync<InvalidOperationException>().WithMessage("*already*");
        await users.CreateAsync(new NewTenantUser($"ben@{tenant.Slug}.test", "Ben", Password, TenantRole.Owner), Cancel);
        await session.CommitAsync(Cancel);
    }

    [Fact]
    public async Task Discovery_advertises_the_public_address_not_the_one_the_server_was_reached_on()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString, issuer: "https://staging.cowos.test/");
        using var client = api.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://internal-alb.example"),
        });

        var discovery = await client.GetFromJsonAsync<JsonElement>(
            new Uri("/api/.well-known/openid-configuration", UriKind.Relative), Cancel);

        discovery.GetProperty("issuer").GetString().Should().Be("https://staging.cowos.test/");
        foreach (var endpoint in new[] { "authorization_endpoint", "token_endpoint", "jwks_uri" })
        {
            discovery.GetProperty(endpoint).GetString().Should().StartWith("https://staging.cowos.test/api/");
        }
    }

    [Fact]
    public async Task A_client_can_exchange_the_session_for_an_access_token_that_carries_the_tenant()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        var user = await SeedUserAsync(api);
        var clientId = $"test-{Guid.NewGuid():N}";
        var redirect = new Uri("https://client.cowos.test/callback");
        await RegisterClientAsync(api, clientId, redirect);
        using var browser = Client(api);
        await SignInAsync(browser, user.Email, Password);

        var verifier = WebEncoders.Base64UrlEncode(RandomNumberGenerator.GetBytes(32));
        var authorize = QueryHelpers.AddQueryString("/api/connect/authorize", new Dictionary<string, string?>
        {
            ["client_id"] = clientId,
            ["redirect_uri"] = redirect.AbsoluteUri,
            ["response_type"] = "code",
            ["code_challenge"] = WebEncoders.Base64UrlEncode(SHA256.HashData(Encoding.ASCII.GetBytes(verifier))),
            ["code_challenge_method"] = "S256",
        });
        using var redirected = await browser.GetAsync(new Uri(authorize, UriKind.Relative), Cancel);
        redirected.StatusCode.Should().Be(HttpStatusCode.Redirect, await redirected.Content.ReadAsStringAsync(Cancel));
        var code = QueryHelpers.ParseQuery(redirected.Headers.Location!.Query)["code"].ToString();

        using var machine = Client(api);
        using var form = new FormUrlEncodedContent(new Dictionary<string, string>
        {
            ["grant_type"] = "authorization_code",
            ["client_id"] = clientId,
            ["redirect_uri"] = redirect.AbsoluteUri,
            ["code"] = code,
            ["code_verifier"] = verifier,
        });
        using var exchanged = await machine.PostAsync(new Uri("/api/connect/token", UriKind.Relative), form, Cancel);
        exchanged.StatusCode.Should().Be(HttpStatusCode.OK, await exchanged.Content.ReadAsStringAsync(Cancel));
        var token = (await exchanged.Content.ReadFromJsonAsync<JsonElement>(Cancel)).GetProperty("access_token").GetString();

        machine.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        (await machine.GetFromJsonAsync<Me>(MeUri, Cancel))!.TenantId.Should().Be(user.TenantId);
    }

    [Fact]
    public async Task Without_a_tenant_or_a_named_email_no_user_is_visible()
    {
        await using var api = new CowosApiFactory(postgres.ConnectionString);
        await SeedUserAsync(api);
        await using var connection = new NpgsqlConnection(postgres.ConnectionString);
        await connection.OpenAsync(Cancel);
        await using var command = new NpgsqlCommand("SELECT count(*) FROM tenant_user", connection);

        (await command.ExecuteScalarAsync(Cancel)).Should().Be(0L);
    }

    private static HttpClient Client(CowosApiFactory api)
        => api.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
            AllowAutoRedirect = false,
        });

    private static async Task<HttpResponseMessage> SignInAsync(HttpClient client, string email, string password)
    {
        using var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/auth/sign-in")
        {
            Content = JsonContent.Create(new { email, password }),
        };
        request.Headers.Add("X-Cowos-Request", "1");
        return await client.SendAsync(request, Cancel);
    }

    private async Task<SeededUser> SeedUserAsync(CowosApiFactory api)
    {
        var tenant = await postgres.SeedTenantAsync();
        var email = $"owner@{tenant.Slug}.test";
        var id = await CreateUserAsync(api, tenant.Id, email);

        return new SeededUser(id, tenant.Id, email, tenant.Hostname);
    }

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

    private static async Task RegisterClientAsync(CowosApiFactory api, string clientId, Uri redirect)
    {
        await using var scope = api.Services.CreateAsyncScope();
        await scope.ServiceProvider.GetRequiredService<IOpenIddictApplicationManager>().CreateAsync(
            new OpenIddictApplicationDescriptor
            {
                ClientId = clientId,
                ClientType = ClientTypes.Public,
                ConsentType = ConsentTypes.Implicit,
                RedirectUris = { redirect },
                Permissions =
                {
                    Permissions.Endpoints.Authorization,
                    Permissions.Endpoints.Token,
                    Permissions.GrantTypes.AuthorizationCode,
                    Permissions.ResponseTypes.Code,
                },
            },
            Cancel);
    }

    private async Task ExecuteAsOwnerAsync(string sql)
    {
        await using var connection = new NpgsqlConnection(postgres.OwnerConnectionString);
        await connection.OpenAsync(Cancel);
        await using var command = new NpgsqlCommand(sql, connection);
        await command.ExecuteNonQueryAsync(Cancel);
    }

    private sealed record SeededUser(Guid Id, Guid TenantId, string Email, string Hostname);

    private sealed record Me(Guid Id, Guid TenantId, string Email, string Role);
}
