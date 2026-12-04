using System.Text;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Cowos.Modules.Identity.Data;

internal sealed class TenantIdentityDbContext(DbContextOptions<TenantIdentityDbContext> options, ITenantContext tenant)
    : TenantDbContext(options, tenant)
{
    public const string HistoryTable = "__migrations_identity";

    public DbSet<TenantUser> Users => Set<TenantUser>();

    public override int SaveChanges(bool acceptAllChangesOnSuccess)
    {
        AssignTenant();
        return base.SaveChanges(acceptAllChangesOnSuccess);
    }

    public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
    {
        AssignTenant();
        return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
    }

    protected override void Configure(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<TenantUser>(user =>
        {
            user.ToTable("tenant_user");
            user.HasKey(u => u.Id);
            user.Property(u => u.Id).ValueGeneratedNever();
            user.Property(u => u.Role).HasConversion<string>();
            user.Property(u => u.ConcurrencyStamp).IsConcurrencyToken();
            user.Property(u => u.Email).IsRequired();
            user.Property(u => u.NormalizedEmail).IsRequired();
            // One account per email across the platform: sign-in on app.cowos.in starts from
            // the email alone.
            user.HasIndex(u => u.NormalizedEmail).IsUnique();
            user.HasIndex(u => new { u.TenantId, u.NormalizedUserName }).IsUnique();
        });
        modelBuilder.Entity<TenantUserClaim>(claim =>
        {
            claim.ToTable("tenant_user_claim");
            claim.HasKey(c => c.Id);
            claim.HasOne<TenantUser>().WithMany().HasForeignKey(c => c.UserId);
        });
        modelBuilder.Entity<TenantUserLogin>(login =>
        {
            login.ToTable("tenant_user_login");
            login.HasKey(l => new { l.LoginProvider, l.ProviderKey });
            login.HasOne<TenantUser>().WithMany().HasForeignKey(l => l.UserId);
        });
        modelBuilder.Entity<TenantUserToken>(token =>
        {
            token.ToTable("tenant_user_token");
            token.HasKey(t => new { t.UserId, t.LoginProvider, t.Name });
            token.HasOne<TenantUser>().WithMany().HasForeignKey(t => t.UserId);
        });

        foreach (var property in modelBuilder.Model.GetEntityTypes().SelectMany(entity => entity.GetProperties()))
        {
            property.SetColumnName(SnakeCase(property.Name));
        }
    }

    private static string SnakeCase(string name)
    {
        var result = new StringBuilder();
        foreach (var letter in name)
        {
            if (char.IsUpper(letter) && result.Length > 0)
            {
                result.Append('_');
            }

            result.Append(char.ToLowerInvariant(letter));
        }

        return result.ToString();
    }

    /// <summary>ASP.NET Core Identity creates claim, login and token rows without knowing about tenants.</summary>
    private void AssignTenant()
    {
        var tenantId = CurrentTenantId;
        foreach (var entry in ChangeTracker.Entries<ITenantOwned>().Where(e => e.State == EntityState.Added))
        {
            if (entry.Entity.TenantId == Guid.Empty && tenantId is { } id)
            {
                entry.Property(nameof(ITenantOwned.TenantId)).CurrentValue = id;
            }
        }
    }
}

/// <summary>Used by <c>dotnet ef migrations add</c> only; it never connects.</summary>
internal sealed class TenantIdentityDesignTimeFactory : IDesignTimeDbContextFactory<TenantIdentityDbContext>
{
    public TenantIdentityDbContext CreateDbContext(string[] args)
        => new(ModuleData.MigrationOptions<TenantIdentityDbContext>("Host=localhost", TenantIdentityDbContext.HistoryTable), new TenantContext());
}
