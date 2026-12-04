using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.SharedKernel.Modules;

/// <summary>
/// One area of the modular monolith (08 §4). A module registers its own services and
/// endpoints; other modules reach it only through its <c>Contracts</c> namespace or
/// domain events, never its internals (enforced by Cowos.ArchitectureTests).
/// </summary>
public interface ICowosModule
{
    /// <summary>The module's name as written in 08 §4, for example "Booking".</summary>
    string Name { get; }

    void AddServices(IServiceCollection services, IConfiguration configuration);

    /// <summary>Services only the web API needs, such as sign-in schemes. The worker skips them.</summary>
    void AddWebServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    void MapEndpoints(IEndpointRouteBuilder endpoints);
}
