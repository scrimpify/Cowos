using System.Security.Claims;
using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;
using OpenIddict.Abstractions;
using OpenIddict.Server.AspNetCore;
using static OpenIddict.Abstractions.OpenIddictConstants;

namespace Cowos.Modules.Identity.Authentication;

internal static class AuthEndpoints
{
    /// <summary>
    /// Cross-site pages cannot add a custom header without a CORS preflight, which this API
    /// never grants, so requiring one stops forged form posts against the session cookie.
    /// </summary>
    public const string RequestHeader = "X-Cowos-Request";

    public static void MapAuthEndpoints(this IEndpointRouteBuilder api)
    {
        var auth = api.MapGroup("/auth");
        auth.MapPost("/sign-in", SignIn)
            .AllowAnonymous()
            .AddEndpointFilter(RequireRequestHeader)
            .WithName("SignIn")
            .WithSummary("Starts an admin session from an email and password.");
        auth.MapPost("/sign-out", (Delegate)SignOut)
            .AllowAnonymous()
            .AddEndpointFilter(RequireRequestHeader)
            .WithName("SignOut")
            .WithSummary("Ends the admin session.");
        auth.MapGet("/me", (Delegate)Me)
            .RequireAuthorization()
            .RequireTenant()
            .WithName("GetMe")
            .WithSummary("Who is signed in.");
    }

    /// <summary>The OIDC endpoints live beside <c>/api/v1</c>, not inside it.</summary>
    public static void MapOidcEndpoints(this IEndpointRouteBuilder root)
    {
        root.MapGet("/api/connect/authorize", Authorize).AllowAnonymous().ExcludeFromDescription();
        root.MapPost("/api/connect/token", Token).AllowAnonymous().ExcludeFromDescription();
    }

    private static async ValueTask<object?> RequireRequestHeader(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
        => context.HttpContext.Request.Headers.ContainsKey(RequestHeader)
            ? await next(context)
            : Results.Problem($"The {RequestHeader} header is required.", statusCode: StatusCodes.Status400BadRequest);

    private static async Task<Results<NoContent, UnauthorizedHttpResult>> SignIn(
        SignInRequest request, HttpContext context, CancellationToken cancellationToken)
    {
        var signIn = context.RequestServices.GetRequiredService<SignInService>();
        // A session already on this request does not decide who may sign in next; the host does.
        var requestTenant = context.User.Identity?.IsAuthenticated == true
            ? null
            : context.RequestServices.GetRequiredService<ITenantContext>().TenantId;

        var user = await signIn.CheckAsync(request.Email ?? "", request.Password ?? "", requestTenant, cancellationToken);
        if (user is null)
        {
            // One answer for every failure, so it does not reveal which emails have accounts.
            return TypedResults.Unauthorized();
        }

        await context.SignInAsync(AuthSchemes.Session, UserPrincipal.Create(user, AuthSchemes.Session));
        return TypedResults.NoContent();
    }

    private static async Task<NoContent> SignOut(HttpContext context)
    {
        await context.SignOutAsync(AuthSchemes.Session);
        return TypedResults.NoContent();
    }

    private static async Task<Results<Ok<SignedInUser>, UnauthorizedHttpResult>> Me(HttpContext context)
    {
        var users = context.RequestServices.GetRequiredService<UserManager<TenantUser>>();
        var user = await users.FindByIdAsync(context.User.FindFirstValue(Claims.Subject) ?? "");
        return user is { IsActive: true }
            ? TypedResults.Ok(new SignedInUser(user.Id, user.TenantId, user.Email!, user.Name, user.Role.ToString()))
            : TypedResults.Unauthorized();
    }

    /// <summary>Gives a registered first-party client a code for whoever holds the session cookie.</summary>
    private static async Task<IResult> Authorize(HttpContext context, CancellationToken cancellationToken)
    {
        var request = context.GetOpenIddictServerRequest()
            ?? throw new InvalidOperationException("This is not an OpenID Connect request.");
        var session = await context.AuthenticateAsync(AuthSchemes.Session);
        var user = session.Succeeded
            ? await UserPrincipal.FindCurrentAsync(context.RequestServices, session.Principal, cancellationToken)
            : null;
        if (user is null)
        {
            return TypedResults.Unauthorized();
        }

        return IssueTokens(user, request.GetScopes());
    }

    /// <summary>Exchanges a code or refresh token, if the user may still sign in.</summary>
    private static async Task<IResult> Token(HttpContext context, CancellationToken cancellationToken)
    {
        var grant = await context.AuthenticateAsync(OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
        var user = grant.Succeeded
            ? await UserPrincipal.FindCurrentAsync(context.RequestServices, grant.Principal, cancellationToken)
            : null;
        if (user is null)
        {
            return Results.Forbid(
                new AuthenticationProperties(new Dictionary<string, string?>
                {
                    [OpenIddictServerAspNetCoreConstants.Properties.Error] = Errors.InvalidGrant,
                }),
                [OpenIddictServerAspNetCoreDefaults.AuthenticationScheme]);
        }

        return IssueTokens(user, grant.Principal!.GetScopes());
    }

    private static IResult IssueTokens(TenantUser user, IEnumerable<string> scopes)
    {
        var principal = UserPrincipal.Create(user, "oidc");
        principal.SetScopes(scopes);
        // The security stamp stays in codes and refresh tokens, which only this server reads.
        principal.SetDestinations(claim => claim.Type == AuthSchemes.SecurityStamp ? [] : [Destinations.AccessToken]);
        return Results.SignIn(principal, authenticationScheme: OpenIddictServerAspNetCoreDefaults.AuthenticationScheme);
    }
}

/// <summary>An email and password.</summary>
internal sealed record SignInRequest(string? Email, string? Password);

/// <summary>The signed-in tenant user.</summary>
internal sealed record SignedInUser(Guid Id, Guid TenantId, string Email, string Name, string Role);
