namespace Cowos.Modules.Identity.Authentication;

internal static class AuthSchemes
{
    /// <summary>Picks the cookie or the bearer token, by what the request carries.</summary>
    public const string Default = "cowos";

    /// <summary>The admin portals' BFF session (NFR-SEC-04): the browser holds only this cookie.</summary>
    public const string Session = "cowos-session";

    /// <summary>"__Host-" makes browsers require Secure, Path=/ and no Domain.</summary>
    public const string SessionCookie = "__Host-cowos-admin";

    public const string SecurityStamp = "security_stamp";
}
