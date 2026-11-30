using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Booking;

/// <summary>The availability engine, holds, bookings, requests, check-in, reschedule and cancellation. (08 §4)</summary>
public sealed class BookingModule : ICowosModule
{
    public string Name => "Booking";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
