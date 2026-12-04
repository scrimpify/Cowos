using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Identity.Authentication;

/// <summary>
/// OpenIddict builds the addresses in its discovery document from the request. Behind CloudFront
/// that is the load balancer over HTTP, so the OpenID Connect paths are given the configured
/// issuer's scheme and host. Other requests keep their own.
/// </summary>
internal static class PublicAddress
{
    public static void UsePublicAddress(this IApplicationBuilder app)
    {
        var configured = app.ApplicationServices.GetRequiredService<IConfiguration>()["Cowos:Auth:Issuer"];
        if (string.IsNullOrEmpty(configured))
        {
            return;
        }

        var issuer = new Uri(configured, UriKind.Absolute);
        var host = HostString.FromUriComponent(issuer);
        app.Use((context, next) =>
        {
            var path = context.Request.Path;
            if (path.StartsWithSegments("/api/connect") || path.StartsWithSegments("/api/.well-known"))
            {
                context.Request.Scheme = issuer.Scheme;
                context.Request.Host = host;
            }

            return next(context);
        });
    }
}
