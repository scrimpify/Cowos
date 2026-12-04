using Cowos.Modules.Identity.Authentication;
using Cowos.Modules.Identity.Contracts;
using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Identity;

/// <summary>Tenant users, customers (per tenant), OTP, MFA, tokens and roles. (08 §4)</summary>
public sealed class IdentityModule : ICowosModule
{
    public string Name => "Identity";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
        services.AddModuleDbContext<TenantIdentityDbContext>(
            order: 30, TenantIdentityDbContext.HistoryTable, (options, tenant) => new TenantIdentityDbContext(options, tenant));
        services.AddSingleton(new ModuleSchema(40, connectionString => new AuthServerDbContext(
            ModuleData.MigrationOptions<AuthServerDbContext>(connectionString, AuthServerDbContext.HistoryTable))));

        services.AddIdentityCore<TenantUser>(options =>
        {
            options.User.RequireUniqueEmail = true;
            // The user name is the email, so Identity's narrower list of user name characters
            // would refuse real addresses. The email itself is still validated.
            options.User.AllowedUserNameCharacters = "";
            options.Password.RequiredLength = 10;
            // NFR-SEC-02: lockout after 5 failed attempts.
            options.Lockout.MaxFailedAccessAttempts = 5;
            options.Lockout.DefaultLockoutTimeSpan = TimeSpan.FromMinutes(15);
        });
        services.AddScoped<IUserStore<TenantUser>>(provider =>
            new UserOnlyStore<TenantUser, TenantIdentityDbContext, Guid, TenantUserClaim, TenantUserLogin, TenantUserToken>(
                provider.GetRequiredService<TenantIdentityDbContext>()));
        services.AddScoped<ITenantUsers, TenantUsers>();
        services.AddScoped<SignInService>();
    }

    public void AddWebServices(IServiceCollection services, IConfiguration configuration)
        => services.AddCowosAuthentication(configuration);

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
        endpoints.MapAuthEndpoints();
    }

    /// <summary>Must run before authentication, where OpenIddict reads the request's address.</summary>
    public static void UsePublicOpenIdAddress(IApplicationBuilder app) => app.UsePublicAddress();

    /// <summary>The OpenID Connect endpoints, which sit outside the versioned API.</summary>
    public static void MapOpenIdConnect(IEndpointRouteBuilder endpoints) => endpoints.MapOidcEndpoints();
}
