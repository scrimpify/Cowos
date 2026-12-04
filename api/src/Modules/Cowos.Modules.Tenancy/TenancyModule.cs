using Cowos.Modules.Tenancy.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Modules;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Routing;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Tenancy;

/// <summary>Tenants, the tenant state machine, data_seq, feature flags and the tenant catalog. (08 §4)</summary>
public sealed class TenancyModule : ICowosModule
{
    public string Name => "Tenancy";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
        => services.AddModuleDbContext<TenancyDbContext>(
            order: 10, TenancyDbContext.HistoryTable, (options, tenant) => new TenancyDbContext(options, tenant));

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
        => endpoints.MapGet("/public/tenant", GetPublicTenant)
            .AllowAnonymous()
            .RequireTenant()
            .WithName("GetPublicTenant")
            .WithSummary("The business this hostname belongs to.");

    private static async Task<Results<Ok<PublicTenant>, NotFound>> GetPublicTenant(
        HttpContext context, CancellationToken cancellationToken)
    {
        var database = context.RequestServices.GetRequiredService<TenancyDbContext>();
        var tenant = await database.Tenants
            .Select(t => new PublicTenant(t.Slug, t.BrandName))
            .SingleOrDefaultAsync(cancellationToken);
        return tenant is null ? TypedResults.NotFound() : TypedResults.Ok(tenant);
    }
}

/// <summary>What anyone visiting a tenant's site may know about it.</summary>
internal sealed record PublicTenant(string Slug, string BrandName);
