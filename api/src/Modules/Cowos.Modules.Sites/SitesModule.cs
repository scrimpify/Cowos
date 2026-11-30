using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Sites;

/// <summary>Themes, site drafts and versions, the publish pipeline, the live pointer and the edge_sync outbox. (08 §4)</summary>
public sealed class SitesModule : ICowosModule
{
    public string Name => "Sites";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
