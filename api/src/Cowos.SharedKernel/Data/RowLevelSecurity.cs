using Microsoft.EntityFrameworkCore.Migrations;

namespace Cowos.SharedKernel.Data;

public static class RowLevelSecurity
{
    /// <summary>
    /// The current tenant in SQL. NULLIF matters: once a transaction that set it ends, a pooled
    /// connection reports an empty string, not NULL. Both must match no rows.
    /// </summary>
    private const string CurrentTenant = "NULLIF(current_setting('app.tenant_id', true), '')::uuid";

    /// <summary>Call for every tenant table a migration creates (08 §5.2).</summary>
    public static void EnableTenantIsolation(this MigrationBuilder migration, string table, string tenantColumn = "tenant_id")
    {
        ArgumentNullException.ThrowIfNull(migration);
        migration.Sql($"""
            ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;
            ALTER TABLE {table} FORCE ROW LEVEL SECURITY;
            CREATE POLICY tenant_isolation ON {table}
              USING ({tenantColumn} = {CurrentTenant})
              WITH CHECK ({tenantColumn} = {CurrentTenant});
            GRANT SELECT, INSERT, UPDATE, DELETE ON {table} TO cowos_app;
            """);
    }
}
