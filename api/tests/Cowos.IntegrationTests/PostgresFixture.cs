using Testcontainers.PostgreSql;

[assembly: AssemblyFixture(typeof(Cowos.IntegrationTests.PostgresFixture))]

namespace Cowos.IntegrationTests;

/// <summary>
/// One real PostgreSQL 17 (the RDS version, 08 §3) for the whole test run. Docker is required
/// locally and in CI (08 §15).
/// </summary>
public sealed class PostgresFixture : IAsyncLifetime
{
    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine")
        .WithDatabase("cowos")
        .Build();

    public string ConnectionString => _container.GetConnectionString();

    public ValueTask InitializeAsync() => new(_container.StartAsync());

    public ValueTask DisposeAsync() => _container.DisposeAsync();
}
