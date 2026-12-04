using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Cowos.Modules.Tenancy.Data;

internal sealed class TenancyDbContext(DbContextOptions<TenancyDbContext> options, ITenantContext tenant)
    : TenantDbContext(options, tenant)
{
    public const string HistoryTable = "__migrations_tenancy";

    public DbSet<Tenant> Tenants => Set<Tenant>();

    protected override void Configure(ModelBuilder modelBuilder)
        => modelBuilder.Entity<Tenant>(entity =>
        {
            entity.ToTable("tenant");
            entity.Property(t => t.Id).HasColumnName("id").ValueGeneratedNever();
            entity.Property(t => t.Slug).HasColumnName("slug").HasColumnType("citext");
            entity.Property(t => t.BrandName).HasColumnName("brand_name");
            entity.HasIndex(t => t.Slug).IsUnique();
            // The tenant row is its own tenant: filtered by id rather than tenant_id.
            entity.HasQueryFilter(t => (Guid?)t.Id == CurrentTenantId);
        });
}

/// <summary>Used by <c>dotnet ef migrations add</c> only; it never connects.</summary>
internal sealed class TenancyDesignTimeFactory : IDesignTimeDbContextFactory<TenancyDbContext>
{
    public TenancyDbContext CreateDbContext(string[] args)
        => new(ModuleData.MigrationOptions<TenancyDbContext>("Host=localhost", TenancyDbContext.HistoryTable), new TenantContext());
}
