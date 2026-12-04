using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.PlatformBilling;

/// <summary>Metering, rating, server invoices, collection, dunning and the wallet. (08 §4)</summary>
public sealed class PlatformBillingModule : ICowosModule
{
    public string Name => "PlatformBilling";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
