using Cowos.SharedKernel.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Cowos.Modules.Identity.Data;

/// <summary>
/// OpenIddict's clients, authorizations and tokens. Platform data, not tenant data, so it has
/// its own schema outside tenant row-level security (NFR-MT-11).
/// </summary>
internal sealed class AuthServerDbContext(DbContextOptions<AuthServerDbContext> options) : DbContext(options)
{
    public const string Schema = "auth";
    public const string HistoryTable = "__migrations_auth";

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema(Schema);
        modelBuilder.UseOpenIddict();
    }
}

/// <summary>Used by <c>dotnet ef migrations add</c> only; it never connects.</summary>
internal sealed class AuthServerDesignTimeFactory : IDesignTimeDbContextFactory<AuthServerDbContext>
{
    public AuthServerDbContext CreateDbContext(string[] args)
        => new(ModuleData.MigrationOptions<AuthServerDbContext>("Host=localhost", AuthServerDbContext.HistoryTable));
}
