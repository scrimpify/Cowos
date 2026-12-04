using AwesomeAssertions;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.EntityFrameworkCore;

namespace Cowos.IntegrationTests;

/// <summary>The first isolation layer on its own (NFR-MT-02).</summary>
public sealed class QueryFilterTests
{
    [Fact]
    public void Every_entity_in_every_module_has_a_tenant_query_filter()
    {
        var schemas = PostgresFixture.Schemas();
        schemas.Should().NotBeEmpty();

        foreach (var schema in schemas)
        {
            using var context = schema.CreateForMigrations("Host=unused");
            if (context is not TenantDbContext)
            {
                continue; // Platform data, in its own schema.
            }

            var unfiltered = context.Model.GetEntityTypes()
                .Where(entity => entity.GetDeclaredQueryFilters().Count == 0)
                .Select(entity => entity.ClrType.Name);

            unfiltered.Should().BeEmpty($"{context.GetType().Name} must filter every entity by tenant");
        }
    }
}
