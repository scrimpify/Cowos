using Cowos.Composition;
using Cowos.SharedKernel.Data;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using Testcontainers.PostgreSql;

[assembly: AssemblyFixture(typeof(Cowos.IntegrationTests.PostgresFixture))]

namespace Cowos.IntegrationTests;

/// <summary>
/// One real PostgreSQL 17 (the RDS version, 08 §3) for the whole test run, migrated the way a
/// deploy does it. The API connects as <c>cowos_app</c>, so row-level security applies. Docker
/// is required locally and in CI (08 §15).
/// </summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private const string AppPassword = "cowos_test_'only";

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine")
        .WithDatabase("cowos")
        .Build();

    /// <summary>The application role: what the API uses.</summary>
    public string ConnectionString => new NpgsqlConnectionStringBuilder(_container.GetConnectionString())
    {
        Username = "cowos_app",
        Password = AppPassword,
    }.ConnectionString;

    /// <summary>The container's superuser, which bypasses row-level security. For seeding only.</summary>
    public string OwnerConnectionString => _container.GetConnectionString();

    public static IReadOnlyList<ModuleSchema> Schemas()
    {
        var services = new ServiceCollection();
        var configuration = new ConfigurationBuilder().Build();
        foreach (var module in ModuleCatalog.All)
        {
            module.AddServices(services, configuration);
        }

        using var provider = services.BuildServiceProvider();
        return [.. provider.GetServices<ModuleSchema>()];
    }

    public async ValueTask InitializeAsync()
    {
        await _container.StartAsync();
        await SchemaMigrator.MigrateAsync(Schemas(), OwnerConnectionString, AppPassword);
    }

    public ValueTask DisposeAsync() => _container.DisposeAsync();

    /// <summary>A new tenant with one active hostname, unique to the calling test.</summary>
    public async Task<SeededTenant> SeedTenantAsync()
    {
        var id = Guid.CreateVersion7();
        var slug = $"space-{id:N}";
        var tenant = new SeededTenant(id, slug, $"{slug}.cowos.test");

        await using var connection = new NpgsqlConnection(OwnerConnectionString);
        await connection.OpenAsync();
        await using var command = new NpgsqlCommand(
            """
            INSERT INTO tenant (id, slug, brand_name) VALUES (@id, @slug, @slug);
            INSERT INTO domain (id, tenant_id, hostname, status) VALUES (@domain, @id, @host, 'Active');
            """,
            connection);
        command.Parameters.AddWithValue("id", id);
        command.Parameters.AddWithValue("slug", slug);
        command.Parameters.AddWithValue("domain", Guid.CreateVersion7());
        command.Parameters.AddWithValue("host", tenant.Hostname);
        await command.ExecuteNonQueryAsync();
        return tenant;
    }
}

public sealed record SeededTenant(Guid Id, string Slug, string Hostname);
