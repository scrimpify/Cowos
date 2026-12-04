using Cowos.SharedKernel.Jobs;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Cowos.SharedKernel.Data;

/// <summary>Applies every module's migrations and the job tables as the schema owner. Run once per deploy (08 §15).</summary>
public static class SchemaMigrator
{
    public static async Task MigrateAsync(
        IEnumerable<ModuleSchema> schemas,
        string ownerConnectionString,
        string? appRolePassword,
        CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(schemas);

        foreach (var schema in schemas.OrderBy(s => s.Order))
        {
            await using var context = schema.CreateForMigrations(ownerConnectionString);
            await context.Database.MigrateAsync(cancellationToken);
        }

        await JobStorageSetup.InstallAsync(ownerConnectionString, cancellationToken);

        if (!string.IsNullOrEmpty(appRolePassword))
        {
            await SetAppRolePasswordAsync(ownerConnectionString, appRolePassword, cancellationToken);
        }
    }

    private static async Task SetAppRolePasswordAsync(string connectionString, string password, CancellationToken cancellationToken)
    {
        await using var connection = new NpgsqlConnection(connectionString);
        await connection.OpenAsync(cancellationToken);

        // ALTER ROLE takes no parameters, so PostgreSQL quotes the password itself.
        await using var quote = new NpgsqlCommand("SELECT format('ALTER ROLE cowos_app PASSWORD %L', @password)", connection);
        quote.Parameters.AddWithValue("password", password);
        var statement = (string)(await quote.ExecuteScalarAsync(cancellationToken))!;

        await using var alter = new NpgsqlCommand(statement, connection);
        await alter.ExecuteNonQueryAsync(cancellationToken);
    }
}
