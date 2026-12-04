using System.Security.Cryptography;
using System.Text;
using Cowos.SharedKernel.Tenancy;

namespace Cowos.Api.Tenancy;

/// <summary>
/// Resolves the tenant from the hostname CloudFront forwarded (08 §6). X-Cowos-Host counts only
/// with the origin secret; without a configured secret it is never trusted.
/// </summary>
internal sealed class HostTenantMiddleware(RequestDelegate next, IConfiguration configuration)
{
    public const string HostHeader = "X-Cowos-Host";
    public const string SecretHeader = "X-Cowos-Origin-Secret";

    private readonly byte[] _secret = Encoding.UTF8.GetBytes(configuration["Cowos:OriginSecret"] ?? "");

    public async Task InvokeAsync(HttpContext context)
    {
        var host = context.Request.Headers[HostHeader].ToString();
        if (host.Length > 0 && ComesFromTheEdge(context.Request))
        {
            var directory = context.RequestServices.GetRequiredService<IHostTenantDirectory>();
            if (await directory.FindTenantAsync(host, context.RequestAborted) is { } tenantId)
            {
                context.RequestServices.GetRequiredService<TenantContext>().Use(tenantId);
                context.Features.Set(new HostTenant(tenantId));
            }
        }

        await next(context);
    }

    private bool ComesFromTheEdge(HttpRequest request)
        => _secret.Length > 0
            && CryptographicOperations.FixedTimeEquals(_secret, Encoding.UTF8.GetBytes(request.Headers[SecretHeader].ToString()));
}
