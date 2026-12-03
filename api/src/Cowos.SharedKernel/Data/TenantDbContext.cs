using System.Reflection;
using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace Cowos.SharedKernel.Data;

/// <summary>
/// Base of every module's DbContext: the first isolation layer (NFR-MT-02). Every
/// <see cref="ITenantOwned"/> entity is filtered to the current tenant; PostgreSQL row-level
/// security is the second layer.
/// </summary>
public abstract class TenantDbContext : DbContext
{
    private static readonly MethodInfo FilterMethod =
        typeof(TenantDbContext).GetMethod(nameof(FilterByTenant), BindingFlags.Instance | BindingFlags.NonPublic)!;

    private readonly ITenantContext _tenant;

    protected TenantDbContext(DbContextOptions options, ITenantContext tenant)
        : base(options)
    {
        _tenant = tenant;
        // SaveChanges runs inside the unit of work's transaction instead of opening its own.
        Database.AutoTransactionBehavior = AutoTransactionBehavior.Never;
    }

    protected Guid? CurrentTenantId => _tenant.TenantId;

    protected sealed override void OnModelCreating(ModelBuilder modelBuilder)
    {
        ArgumentNullException.ThrowIfNull(modelBuilder);
        Configure(modelBuilder);

        var owned = modelBuilder.Model.GetEntityTypes()
            .Select(entity => entity.ClrType)
            .Where(typeof(ITenantOwned).IsAssignableFrom)
            .ToArray();
        foreach (var type in owned)
        {
            FilterMethod.MakeGenericMethod(type).Invoke(this, [modelBuilder]);
        }
    }

    protected abstract void Configure(ModelBuilder modelBuilder);

    private void FilterByTenant<TEntity>(ModelBuilder modelBuilder)
        where TEntity : class, ITenantOwned
        => modelBuilder.Entity<TEntity>().HasQueryFilter(e => (Guid?)e.TenantId == CurrentTenantId);
}
