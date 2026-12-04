using System.Security.Cryptography;
using Cowos.Modules.Identity.Data;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.IdentityModel.Tokens;
using Npgsql;
using OpenIddict.Validation.AspNetCore;

namespace Cowos.Modules.Identity.Authentication;

/// <summary>The session cookie, the OIDC server (D14) and bearer token validation.</summary>
internal static class AuthSetup
{
    public static void AddCowosAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        var settings = configuration.GetSection("Cowos:Auth");

        // Cookie encryption keys must survive a redeploy, or every deploy signs everyone out.
        var dataProtection = services.AddDataProtection().SetApplicationName("cowos");
        if (settings["DataProtectionPath"] is { Length: > 0 } keyFolder)
        {
            dataProtection.PersistKeysToFileSystem(new DirectoryInfo(keyFolder));
        }

        services.AddAuthentication(AuthSchemes.Default)
            .AddPolicyScheme(AuthSchemes.Default, null, options => options.ForwardDefaultSelector = context =>
                context.Request.Headers.Authorization.ToString().StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase)
                    ? OpenIddictValidationAspNetCoreDefaults.AuthenticationScheme
                    : AuthSchemes.Session)
            .AddCookie(AuthSchemes.Session, ConfigureSessionCookie);

        services.AddDbContext<AuthServerDbContext>((provider, options) => options
            .UseNpgsql(provider.GetRequiredService<NpgsqlDataSource>())
            .UseOpenIddict());

        services.AddOpenIddict()
            .AddCore(core => core.UseEntityFrameworkCore().UseDbContext<AuthServerDbContext>())
            .AddServer(server => ConfigureServer(server, settings))
            .AddValidation(validation =>
            {
                validation.UseLocalServer();
                validation.UseAspNetCore();
            });
    }

    private static void ConfigureSessionCookie(CookieAuthenticationOptions options)
    {
        options.Cookie.Name = AuthSchemes.SessionCookie;
        options.Cookie.HttpOnly = true;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
        options.Cookie.SameSite = SameSiteMode.Lax;
        options.Cookie.Path = "/";
        options.ExpireTimeSpan = TimeSpan.FromHours(12);
        options.SlidingExpiration = true;

        // An API answers with a status, not a redirect to a sign-in page.
        options.Events.OnRedirectToLogin = context =>
        {
            context.Response.StatusCode = StatusCodes.Status401Unauthorized;
            return Task.CompletedTask;
        };
        options.Events.OnRedirectToAccessDenied = context =>
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            return Task.CompletedTask;
        };
        options.Events.OnValidatePrincipal = async context =>
        {
            var user = await UserPrincipal.FindCurrentAsync(
                context.HttpContext.RequestServices, context.Principal!, context.HttpContext.RequestAborted);
            if (user is null)
            {
                context.RejectPrincipal();
                await context.HttpContext.SignOutAsync(AuthSchemes.Session);
            }
        };
    }

    private static void ConfigureServer(OpenIddictServerBuilder server, IConfiguration settings)
    {
        // Under /api so that CloudFront routes them to the app server.
        server.SetAuthorizationEndpointUris("api/connect/authorize")
            .SetTokenEndpointUris("api/connect/token")
            .SetConfigurationEndpointUris("api/.well-known/openid-configuration")
            .SetJsonWebKeySetEndpointUris("api/.well-known/jwks");

        // Behind CloudFront the server sees the load balancer's name, so the deploy says what
        // the public address is.
        if (settings["Issuer"] is { Length: > 0 } issuer)
        {
            server.SetIssuer(new Uri(issuer, UriKind.Absolute));
        }

        server.AllowAuthorizationCodeFlow()
            .RequireProofKeyForCodeExchange()
            .AllowRefreshTokenFlow();

        // NFR-SEC-04: 15-minute access tokens; refresh tokens rotate on use.
        server.SetAccessTokenLifetime(TimeSpan.FromMinutes(15));

        // With neither key files nor the development switch there are no keys, and the server
        // refuses to answer: a deploy without them fails its health check.
        if (settings["SigningKeyPath"] is { Length: > 0 } signing && settings["EncryptionKeyPath"] is { Length: > 0 } encryption)
        {
            server.AddSigningKey(ReadKey(signing)).AddEncryptionKey(ReadKey(encryption));
        }
        else if (settings.GetValue<bool>("EphemeralKeys"))
        {
            server.AddEphemeralSigningKey().AddEphemeralEncryptionKey();
        }

        var aspNetCore = server.UseAspNetCore()
            .EnableAuthorizationEndpointPassthrough()
            .EnableTokenEndpointPassthrough();

        // CloudFront terminates TLS and reaches the app server over HTTP until the domains exist.
        if (settings.GetValue<bool>("TlsAtEdge"))
        {
            aspNetCore.DisableTransportSecurityRequirement();
        }
    }

    private static RsaSecurityKey ReadKey(string path)
    {
        var rsa = RSA.Create();
        rsa.ImportFromPem(File.ReadAllText(path));
        return new RsaSecurityKey(rsa);
    }
}
