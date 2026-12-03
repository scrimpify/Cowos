using Cowos.SharedKernel.Data;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.SharedKernel.Tenancy;

public static class TenantEndpoints
{
    /// <summary>
    /// Runs the endpoint inside one tenant transaction and commits before the response is
    /// written. A request with no resolved tenant gets 404. A thrown exception or an error
    /// status rolls back.
    /// </summary>
    public static TBuilder RequireTenant<TBuilder>(this TBuilder builder)
        where TBuilder : IEndpointConventionBuilder
        => builder.AddEndpointFilter<TBuilder>(async (context, next) =>
        {
            var services = context.HttpContext.RequestServices;
            if (services.GetRequiredService<ITenantContext>().TenantId is null)
            {
                return Results.NotFound();
            }

            var session = services.GetRequiredService<TenantDbSession>();
            var cancellationToken = context.HttpContext.RequestAborted;
            await session.BeginAsync(cancellationToken);

            var result = await next(context);
            var outcome = result is INestedHttpResult nested ? nested.Result : result;
            if (outcome is not IStatusCodeHttpResult { StatusCode: >= 400 })
            {
                await session.CommitAsync(cancellationToken);
            }

            return result;
        });
}
