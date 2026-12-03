using Cowos.SharedKernel.Tenancy;
using Npgsql;

namespace Cowos.Modules.Domains;

/// <summary>
/// Finds a host's tenant before any tenant is known. The transaction names the one hostname it
/// is looking up, and the <c>host_lookup</c> policy shows that row and no other.
/// </summary>
internal sealed class HostTenantDirectory(NpgsqlDataSource dataSource) : IHostTenantDirectory
{
    public async Task<Guid?> FindTenantAsync(string hostname, CancellationToken cancellationToken)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);

        await using var declare = new NpgsqlCommand("SELECT set_config('app.lookup_host', @host, true)", connection, transaction);
        declare.Parameters.AddWithValue("host", hostname);
        await declare.ExecuteNonQueryAsync(cancellationToken);

        await using var find = new NpgsqlCommand(
            "SELECT tenant_id FROM domain WHERE hostname = @host::citext AND status IN ('Active', 'Degraded')",
            connection, transaction);
        find.Parameters.AddWithValue("host", hostname);
        return await find.ExecuteScalarAsync(cancellationToken) as Guid?;
    }
}
