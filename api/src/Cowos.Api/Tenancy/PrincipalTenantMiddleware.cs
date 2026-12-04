using Cowos.SharedKernel.Tenancy;

namespace Cowos.Api.Tenancy;

/// <summary>
/// Takes the tenant of a signed-in user from their cookie or access token (08 §5.2). A user of
/// one tenant on another tenant's host gets 403.
/// </summary>
internal sealed class PrincipalTenantMiddleware(RequestDelegate next)
{
    public async Task InvokeAsync(HttpContext context)
    {
        if (context.User.Identity?.IsAuthenticated == true
            && Guid.TryParse(context.User.FindFirst(CowosClaims.TenantId)?.Value, out var tenantId))
        {
            var tenant = context.RequestServices.GetRequiredService<TenantContext>();
            if (tenant.TenantId is { } fromHost && fromHost != tenantId)
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                return;
            }

            tenant.Use(tenantId);
        }

        await next(context);
    }
}
