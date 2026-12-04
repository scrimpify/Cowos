namespace Cowos.SharedKernel.Tenancy;

/// <summary>
/// The tenant of the verified hostname a request arrived on, kept as a request feature. It is
/// not the same as <see cref="ITenantContext"/>, which a signed-in user can also set.
/// </summary>
public sealed record HostTenant(Guid TenantId);
