using Hangfire;
using Hangfire.PostgreSql;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Cowos.SharedKernel.Jobs;

/// <summary>Hangfire on PostgreSQL (D13, 08 §12).</summary>
public static class JobStorageSetup
{
    /// <summary>Hangfire's own tables: platform data, outside tenant row-level security.</summary>
    public const string Schema = "hangfire";

    /// <summary>Lets a host enqueue and run jobs. The migrator creates the tables.</summary>
    public static IServiceCollection AddCowosJobStorage(this IServiceCollection services)
    {
        services.AddSingleton<TenantStep>();
        services.AddHangfire((provider, hangfire) =>
        {
            var connectionString = provider.GetRequiredService<IConfiguration>().GetConnectionString("Cowos")
                ?? throw new InvalidOperationException("ConnectionStrings:Cowos is not set.");
            hangfire
                .UseSimpleAssemblyNameTypeSerializer()
                .UseRecommendedSerializerSettings()
                .UsePostgreSqlStorage(
                    storage => storage.UseNpgsqlConnection(connectionString),
                    new PostgreSqlStorageOptions
                    {
                        SchemaName = Schema,
                        // The application role cannot create tables.
                        PrepareSchemaIfNecessary = false,
                        QueuePollInterval = TimeSpan.FromSeconds(1),
                        // A job still running keeps its claim; one whose worker died is picked up again.
                        UseSlidingInvisibilityTimeout = true,
                    });
        });
        return services;
    }

    /// <summary>Creates or upgrades Hangfire's tables as the schema owner and lets the app role use them.</summary>
    internal static async Task InstallAsync(string ownerConnectionString, CancellationToken cancellationToken)
    {
        await using var connection = new NpgsqlConnection(ownerConnectionString);
        await connection.OpenAsync(cancellationToken);
        PostgreSqlObjectsInstaller.Install(connection, Schema);

        await using var grant = new NpgsqlCommand(
            $"""
            GRANT USAGE ON SCHEMA {Schema} TO cowos_app;
            GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA {Schema} TO cowos_app;
            GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA {Schema} TO cowos_app;
            """,
            connection);
        await grant.ExecuteNonQueryAsync(cancellationToken);
    }
}
