using AwesomeAssertions;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Npgsql;

namespace Cowos.IntegrationTests;

/// <summary>PostgreSQL row-level security as the application role (08 §5.2, NFR-MT-02, NFR-MT-09).</summary>
public sealed class TenantIsolationTests(PostgresFixture postgres)
{
    private static CancellationToken Cancel => TestContext.Current.CancellationToken;

    [Fact]
    public async Task A_tenant_reads_only_its_own_rows()
    {
        var a = await postgres.SeedTenantAsync();
        await postgres.SeedTenantAsync();
        await using var source = NpgsqlDataSource.Create(postgres.ConnectionString);
        await using var session = await OpenSessionAsync(source, a.Id);

        (await TenantsVisibleAsync(session.Connection)).Should().Equal(a.Id);
        (await CountAsync(session.Connection, "SELECT count(*) FROM domain")).Should().Be(1);
    }

    [Fact]
    public async Task A_tenant_cannot_change_another_tenants_rows()
    {
        var a = await postgres.SeedTenantAsync();
        var b = await postgres.SeedTenantAsync();
        await using var source = NpgsqlDataSource.Create(postgres.ConnectionString);
        await using var session = await OpenSessionAsync(source, a.Id);

        (await ExecuteAsync(session.Connection, $"UPDATE domain SET status = 'Removed' WHERE tenant_id = '{b.Id}'")).Should().Be(0);
        (await ExecuteAsync(session.Connection, $"DELETE FROM domain WHERE tenant_id = '{b.Id}'")).Should().Be(0);

        var insert = () => ExecuteAsync(
            session.Connection,
            $"INSERT INTO domain (id, tenant_id, hostname, status) VALUES (gen_random_uuid(), '{b.Id}', 'stolen.cowos.test', 'Active')");
        (await insert.Should().ThrowAsync<PostgresException>())
            .Which.SqlState.Should().Be(PostgresErrorCodes.InsufficientPrivilege);
    }

    [Fact]
    public async Task Without_a_tenant_no_rows_are_visible()
    {
        await postgres.SeedTenantAsync();
        await using var connection = new NpgsqlConnection(postgres.ConnectionString);
        await connection.OpenAsync(Cancel);

        (await CountAsync(connection, "SELECT count(*) FROM tenant")).Should().Be(0);
        (await CountAsync(connection, "SELECT count(*) FROM domain")).Should().Be(0);
    }

    [Fact]
    public async Task A_reused_connection_carries_no_tenant_to_the_next_borrower()
    {
        var a = await postgres.SeedTenantAsync();
        var b = await postgres.SeedTenantAsync();
        // One physical connection, and no reset between borrowers: the worst case.
        var pooled = new NpgsqlConnectionStringBuilder(postgres.ConnectionString)
        {
            MaxPoolSize = 1,
            NoResetOnClose = true,
        }.ConnectionString;
        await using var source = NpgsqlDataSource.Create(pooled);
        var backends = new HashSet<int>();

        foreach (var tenant in new[] { a, b, a, b })
        {
            await using (var session = await OpenSessionAsync(source, tenant.Id))
            {
                backends.Add(session.Connection.ProcessID);
                (await TenantsVisibleAsync(session.Connection)).Should().Equal(tenant.Id);
                await session.CommitAsync(Cancel);
            }

            await using var next = await source.OpenConnectionAsync(Cancel);
            backends.Add(next.ProcessID);
            (await TenantsVisibleAsync(next)).Should().BeEmpty();
        }

        backends.Should().ContainSingle("the test means nothing unless the connection was reused");
    }

    [Fact]
    public async Task Work_that_is_not_committed_is_rolled_back()
    {
        var a = await postgres.SeedTenantAsync();
        await using var source = NpgsqlDataSource.Create(postgres.ConnectionString);

        await using (var session = await OpenSessionAsync(source, a.Id))
        {
            (await ExecuteAsync(session.Connection, "UPDATE domain SET status = 'Degraded'")).Should().Be(1);
        }

        await using var check = await OpenSessionAsync(source, a.Id);
        (await CountAsync(check.Connection, "SELECT count(*) FROM domain WHERE status = 'Active'")).Should().Be(1);
    }

    [Fact]
    public async Task Every_table_with_tenant_data_forces_row_level_security()
    {
        await using var connection = new NpgsqlConnection(postgres.OwnerConnectionString);
        await connection.OpenAsync(Cancel);
        await using var command = new NpgsqlCommand(
            """
            SELECT relname FROM pg_class
            WHERE relnamespace = 'public'::regnamespace AND relkind IN ('r', 'p')
              AND relname NOT LIKE '\_\_migrations\_%'
              AND NOT (relrowsecurity AND relforcerowsecurity)
            """,
            connection);
        await using var reader = await command.ExecuteReaderAsync(Cancel);
        var unprotected = new List<string>();
        while (await reader.ReadAsync(Cancel))
        {
            unprotected.Add(reader.GetString(0));
        }

        unprotected.Should().BeEmpty("a migration that adds a tenant table must call EnableTenantIsolation");
    }

    [Fact]
    public async Task The_application_role_cannot_bypass_row_level_security()
    {
        await using var connection = new NpgsqlConnection(postgres.ConnectionString);
        await connection.OpenAsync(Cancel);

        (await CountAsync(connection, "SELECT count(*) FROM pg_roles WHERE rolname = current_user AND (rolsuper OR rolbypassrls)"))
            .Should().Be(0);
        (await CountAsync(connection, "SELECT count(*) FROM pg_tables WHERE tableowner = current_user"))
            .Should().Be(0);
    }

    [Fact]
    public async Task A_unit_of_work_can_start_another_transaction_after_committing()
    {
        var tenant = await postgres.SeedTenantAsync();
        await using var source = NpgsqlDataSource.Create(postgres.ConnectionString);
        await using var session = await OpenSessionAsync(source, tenant.Id);
        await session.CommitAsync(Cancel);

        await session.BeginAsync(Cancel);

        (await TenantsVisibleAsync(session.Connection)).Should().Equal(tenant.Id);
    }

    private static async Task<TenantDbSession> OpenSessionAsync(NpgsqlDataSource source, Guid tenantId)
    {
        var tenant = new TenantContext();
        tenant.Use(tenantId);
        var session = new TenantDbSession(source, tenant);
        await session.BeginAsync(Cancel);
        return session;
    }

    private static async Task<List<Guid>> TenantsVisibleAsync(NpgsqlConnection connection)
    {
        await using var command = new NpgsqlCommand("SELECT id FROM tenant", connection);
        await using var reader = await command.ExecuteReaderAsync(Cancel);
        var ids = new List<Guid>();
        while (await reader.ReadAsync(Cancel))
        {
            ids.Add(reader.GetGuid(0));
        }

        return ids;
    }

    private static async Task<long> CountAsync(NpgsqlConnection connection, string sql)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        return (long)(await command.ExecuteScalarAsync(Cancel))!;
    }

    private static async Task<int> ExecuteAsync(NpgsqlConnection connection, string sql)
    {
        await using var command = new NpgsqlCommand(sql, connection);
        return await command.ExecuteNonQueryAsync(Cancel);
    }
}
