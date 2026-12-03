using Cowos.SharedKernel.Tenancy;
using Npgsql;

namespace Cowos.SharedKernel.Data;

/// <summary>
/// The one connection and explicit transaction of a unit of work (08 §5.2, R3). The first
/// statement sets the tenant for this transaction only, so nothing outlives it on a pooled
/// connection. Every module's DbContext in the scope shares the connection.
/// </summary>
public sealed class TenantDbSession(NpgsqlDataSource dataSource, ITenantContext tenant) : IAsyncDisposable, IDisposable
{
    private NpgsqlConnection? _connection;
    private NpgsqlTransaction? _transaction;

    public NpgsqlConnection Connection => _connection ??= dataSource.CreateConnection();

    public bool IsActive => _transaction is not null;

    public async Task BeginAsync(CancellationToken cancellationToken)
    {
        var tenantId = tenant.TenantId
            ?? throw new InvalidOperationException("No tenant is set for this unit of work.");
        if (IsActive)
        {
            throw new InvalidOperationException("This unit of work already has a transaction.");
        }

        await Connection.OpenAsync(cancellationToken);
        _transaction = await Connection.BeginTransactionAsync(cancellationToken);

        await using var command = new NpgsqlCommand("SELECT set_config('app.tenant_id', @id, true)", Connection, _transaction);
        command.Parameters.AddWithValue("id", tenantId.ToString());
        await command.ExecuteNonQueryAsync(cancellationToken);
    }

    public async Task CommitAsync(CancellationToken cancellationToken)
    {
        var transaction = _transaction ?? throw new InvalidOperationException("There is no transaction to commit.");
        await transaction.CommitAsync(cancellationToken);
        await transaction.DisposeAsync();
        _transaction = null;
    }

    /// <summary>Rolls back anything not committed.</summary>
    public async ValueTask DisposeAsync()
    {
        if (_transaction is not null)
        {
            await _transaction.DisposeAsync();
            _transaction = null;
        }

        if (_connection is not null)
        {
            await _connection.DisposeAsync();
            _connection = null;
        }
    }

    public void Dispose()
    {
        _transaction?.Dispose();
        _transaction = null;
        _connection?.Dispose();
        _connection = null;
    }
}
