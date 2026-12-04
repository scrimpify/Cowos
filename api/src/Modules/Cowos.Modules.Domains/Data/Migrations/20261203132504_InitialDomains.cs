using System;
using Cowos.SharedKernel.Data;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Cowos.Modules.Domains.Data.Migrations
{
    /// <inheritdoc />
    public partial class InitialDomains : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("Npgsql:PostgresExtension:citext", ",,");

            migrationBuilder.CreateTable(
                name: "domain",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    hostname = table.Column<string>(type: "citext", nullable: false),
                    status = table.Column<string>(type: "text", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_domain", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_domain_hostname",
                table: "domain",
                column: "hostname",
                unique: true,
                filter: "status <> 'Removed'");

            migrationBuilder.CreateIndex(
                name: "IX_domain_tenant_id_id",
                table: "domain",
                columns: new[] { "tenant_id", "id" });

            migrationBuilder.EnableTenantIsolation("domain");

            // A domain cannot point at a tenant that does not exist. SQL, because the tenant
            // table belongs to the Tenancy module.
            migrationBuilder.Sql("""
                ALTER TABLE domain ADD CONSTRAINT fk_domain_tenant FOREIGN KEY (tenant_id) REFERENCES tenant (id);

                -- Host resolution runs before a tenant is known: it sees only the row of the
                -- hostname it names for its own transaction (08 §6).
                CREATE POLICY host_lookup ON domain FOR SELECT
                  USING (hostname = NULLIF(current_setting('app.lookup_host', true), '')::citext
                         AND status IN ('Active', 'Degraded'));
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "domain");
        }
    }
}
