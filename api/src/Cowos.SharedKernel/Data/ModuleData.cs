using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace Cowos.SharedKernel.Data;

/// <summary>A module's tables and migrations. <see cref="Order"/> is the order migrations run in.</summary>
public sealed record ModuleSchema(int Order, Func<string, TenantDbContext> CreateForMigrations);

public static class ModuleData
{
    public static IServiceCollection AddModuleDbContext<TContext>(
        this IServiceCollection services,
        int order,
        string historyTable,
        Func<DbContextOptions<TContext>, ITenantContext, TContext> create)
        where TContext : TenantDbContext
    {
        services.AddTenantData();
        services.AddSingleton(new ModuleSchema(order, connectionString =>
            create(MigrationOptions<TContext>(connectionString, historyTable), new TenantContext())));
        services.AddScoped(provider =>
        {
            var session = provider.GetRequiredService<TenantDbSession>();
            var options = new DbContextOptionsBuilder<TContext>()
                .UseNpgsql(session.Connection)
                .AddInterceptors(new TenantTransactionGuard(session))
                .Options;
            return create(options, provider.GetRequiredService<ITenantContext>());
        });
        return services;
    }

    public static IServiceCollection AddTenantData(this IServiceCollection services)
    {
        services.TryAddScoped<TenantContext>();
        services.TryAddScoped<ITenantContext>(provider => provider.GetRequiredService<TenantContext>());
        services.TryAddScoped<TenantDbSession>();
        return services;
    }

    /// <summary>Options for the migrator and <c>dotnet ef</c>, which connect as the schema owner.</summary>
    public static DbContextOptions<TContext> MigrationOptions<TContext>(string connectionString, string historyTable)
        where TContext : DbContext
        => new DbContextOptionsBuilder<TContext>()
            .UseNpgsql(connectionString, npgsql => npgsql.MigrationsHistoryTable(historyTable))
            .Options;
}
