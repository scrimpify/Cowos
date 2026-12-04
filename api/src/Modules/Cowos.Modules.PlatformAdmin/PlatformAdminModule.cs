using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.PlatformAdmin;

/// <summary>Super Admin actions, the rate card, the tenant scorecard and offer codes. (08 §4)</summary>
public sealed class PlatformAdminModule : ICowosModule
{
    public string Name => "PlatformAdmin";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
