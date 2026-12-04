using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Crm;

/// <summary>Customers, companies, leads, tours, notes, consent records and DPDP requests. (08 §4)</summary>
public sealed class CrmModule : ICowosModule
{
    public string Name => "Crm";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
