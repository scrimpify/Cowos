using Cowos.Modules.Domains.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Modules;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Domains;

/// <summary>Hostnames, verification and certificate status. (08 §4)</summary>
public sealed class DomainsModule : ICowosModule
{
    public string Name => "Domains";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddModuleDbContext<DomainsDbContext>(
            order: 20, DomainsDbContext.HistoryTable, (options, tenant) => new DomainsDbContext(options, tenant));
        services.AddScoped<IHostTenantDirectory, HostTenantDirectory>();
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
