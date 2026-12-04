using System.Security.Claims;
using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace Cowos.Modules.Identity.Authentication;

internal static class UserPrincipal
{
    public static ClaimsPrincipal Create(TenantUser user, string authenticationType)
    {
        var identity = new ClaimsIdentity(authenticationType, Claims.Name, Claims.Role);
        identity.AddClaim(new Claim(Claims.Subject, user.Id.ToString()));
        identity.AddClaim(new Claim(CowosClaims.TenantId, user.TenantId.ToString()));
        identity.AddClaim(new Claim(Claims.Role, user.Role.ToString()));
        identity.AddClaim(new Claim(AuthSchemes.SecurityStamp, user.SecurityStamp ?? ""));
        return new ClaimsPrincipal(identity);
    }

    /// <summary>
    /// The signed-in user as stored now, or null if they were deactivated or removed, or their
    /// password or security settings changed since they signed in. Runs in its own tenant
    /// transaction, because it is asked while the request is still being authenticated.
    /// </summary>
    public static async Task<TenantUser?> FindCurrentAsync(
        IServiceProvider services, ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        var subject = principal.FindFirst(Claims.Subject)?.Value;
        if (subject is null || !Guid.TryParse(principal.FindFirst(CowosClaims.TenantId)?.Value, out var tenantId))
        {
            return null;
        }

        await using var scope = services.CreateAsyncScope();
        scope.ServiceProvider.GetRequiredService<TenantContext>().Use(tenantId);
        await scope.ServiceProvider.GetRequiredService<TenantDbSession>().BeginAsync(cancellationToken);

        var user = await scope.ServiceProvider.GetRequiredService<UserManager<TenantUser>>().FindByIdAsync(subject);
        return user is { IsActive: true } && user.SecurityStamp == principal.FindFirst(AuthSchemes.SecurityStamp)?.Value
            ? user
            : null;
    }
}
