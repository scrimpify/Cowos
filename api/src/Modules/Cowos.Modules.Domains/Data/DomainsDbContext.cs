using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Cowos.Modules.Domains.Data;

internal sealed class DomainsDbContext(DbContextOptions<DomainsDbContext> options, ITenantContext tenant)
    : TenantDbContext(options, tenant)
{
    public const string HistoryTable = "__migrations_domains";

    public DbSet<Domain> Domains => Set<Domain>();

    protected override void Configure(ModelBuilder modelBuilder)
        => modelBuilder.Entity<Domain>(entity =>
        {
            entity.ToTable("domain");
            entity.Property(d => d.Id).HasColumnName("id").ValueGeneratedNever();
            entity.Property(d => d.TenantId).HasColumnName("tenant_id");
            entity.Property(d => d.Hostname).HasColumnName("hostname").HasColumnType("citext");
            entity.Property(d => d.Status).HasColumnName("status");
            // Unique across the platform until a domain is removed (09 §4).
            entity.HasIndex(d => d.Hostname).IsUnique().HasFilter("status <> 'Removed'");
            entity.HasIndex(d => new { d.TenantId, d.Id });
        });
}

/// <summary>Used by <c>dotnet ef migrations add</c> only; it never connects.</summary>
internal sealed class DomainsDesignTimeFactory : IDesignTimeDbContextFactory<DomainsDbContext>
{
    public DomainsDbContext CreateDbContext(string[] args)
        => new(ModuleData.MigrationOptions<DomainsDbContext>("Host=localhost", DomainsDbContext.HistoryTable), new TenantContext());
}
