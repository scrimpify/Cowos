namespace Cowos.SharedKernel.Tenancy;

/// <summary>Claim names in the session cookie and in access tokens.</summary>
public static class CowosClaims
{
    /// <summary>The tenant a signed-in user belongs to. Written only by this server.</summary>
    public const string TenantId = "tenant_id";
}
