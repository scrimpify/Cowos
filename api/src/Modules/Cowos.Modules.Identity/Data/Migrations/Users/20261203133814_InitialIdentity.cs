using System;
using Cowos.SharedKernel.Data;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace Cowos.Modules.Identity.Data.Migrations.Users
{
    /// <inheritdoc />
    public partial class InitialIdentity : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "tenant_user",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    role = table.Column<string>(type: "text", nullable: false),
                    is_active = table.Column<bool>(type: "boolean", nullable: false),
                    user_name = table.Column<string>(type: "text", nullable: true),
                    normalized_user_name = table.Column<string>(type: "text", nullable: true),
                    email = table.Column<string>(type: "text", nullable: false),
                    normalized_email = table.Column<string>(type: "text", nullable: false),
                    email_confirmed = table.Column<bool>(type: "boolean", nullable: false),
                    password_hash = table.Column<string>(type: "text", nullable: true),
                    security_stamp = table.Column<string>(type: "text", nullable: true),
                    concurrency_stamp = table.Column<string>(type: "text", nullable: true),
                    phone_number = table.Column<string>(type: "text", nullable: true),
                    phone_number_confirmed = table.Column<bool>(type: "boolean", nullable: false),
                    two_factor_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    lockout_end = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: true),
                    lockout_enabled = table.Column<bool>(type: "boolean", nullable: false),
                    access_failed_count = table.Column<int>(type: "integer", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tenant_user", x => x.id);
                });

            migrationBuilder.CreateTable(
                name: "tenant_user_claim",
                columns: table => new
                {
                    id = table.Column<int>(type: "integer", nullable: false)
                        .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    claim_type = table.Column<string>(type: "text", nullable: true),
                    claim_value = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tenant_user_claim", x => x.id);
                    table.ForeignKey(
                        name: "FK_tenant_user_claim_tenant_user_user_id",
                        column: x => x.user_id,
                        principalTable: "tenant_user",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "tenant_user_login",
                columns: table => new
                {
                    login_provider = table.Column<string>(type: "text", nullable: false),
                    provider_key = table.Column<string>(type: "text", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    provider_display_name = table.Column<string>(type: "text", nullable: true),
                    user_id = table.Column<Guid>(type: "uuid", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tenant_user_login", x => new { x.login_provider, x.provider_key });
                    table.ForeignKey(
                        name: "FK_tenant_user_login_tenant_user_user_id",
                        column: x => x.user_id,
                        principalTable: "tenant_user",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "tenant_user_token",
                columns: table => new
                {
                    user_id = table.Column<Guid>(type: "uuid", nullable: false),
                    login_provider = table.Column<string>(type: "text", nullable: false),
                    name = table.Column<string>(type: "text", nullable: false),
                    tenant_id = table.Column<Guid>(type: "uuid", nullable: false),
                    value = table.Column<string>(type: "text", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tenant_user_token", x => new { x.user_id, x.login_provider, x.name });
                    table.ForeignKey(
                        name: "FK_tenant_user_token_tenant_user_user_id",
                        column: x => x.user_id,
                        principalTable: "tenant_user",
                        principalColumn: "id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_tenant_user_normalized_email",
                table: "tenant_user",
                column: "normalized_email",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_tenant_user_tenant_id_normalized_user_name",
                table: "tenant_user",
                columns: new[] { "tenant_id", "normalized_user_name" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_tenant_user_claim_user_id",
                table: "tenant_user_claim",
                column: "user_id");

            migrationBuilder.CreateIndex(
                name: "IX_tenant_user_login_user_id",
                table: "tenant_user_login",
                column: "user_id");

            foreach (var table in new[] { "tenant_user", "tenant_user_claim", "tenant_user_login", "tenant_user_token" })
            {
                migrationBuilder.EnableTenantIsolation(table);
            }

            migrationBuilder.Sql("""
                ALTER TABLE tenant_user ADD CONSTRAINT fk_tenant_user_tenant FOREIGN KEY (tenant_id) REFERENCES tenant (id);

                -- A child row cannot point at another tenant's user (08 §5.2).
                ALTER TABLE tenant_user ADD CONSTRAINT uq_tenant_user_tenant_id UNIQUE (tenant_id, id);
                ALTER TABLE tenant_user_claim ADD CONSTRAINT fk_tenant_user_claim_same_tenant
                  FOREIGN KEY (tenant_id, user_id) REFERENCES tenant_user (tenant_id, id) ON DELETE CASCADE;
                ALTER TABLE tenant_user_login ADD CONSTRAINT fk_tenant_user_login_same_tenant
                  FOREIGN KEY (tenant_id, user_id) REFERENCES tenant_user (tenant_id, id) ON DELETE CASCADE;
                ALTER TABLE tenant_user_token ADD CONSTRAINT fk_tenant_user_token_same_tenant
                  FOREIGN KEY (tenant_id, user_id) REFERENCES tenant_user (tenant_id, id) ON DELETE CASCADE;
                GRANT USAGE ON SEQUENCE tenant_user_claim_id_seq TO cowos_app;

                -- Sign-in starts before a tenant is known: it sees only the account of the
                -- email it names for its own transaction.
                CREATE POLICY sign_in_lookup ON tenant_user FOR SELECT
                  USING (normalized_email = NULLIF(current_setting('app.lookup_email', true), ''));
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "tenant_user_claim");

            migrationBuilder.DropTable(
                name: "tenant_user_login");

            migrationBuilder.DropTable(
                name: "tenant_user_token");

            migrationBuilder.DropTable(
                name: "tenant_user");
        }
    }
}
