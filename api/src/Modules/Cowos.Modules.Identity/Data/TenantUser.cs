using Cowos.Modules.Identity.Contracts;
using Cowos.SharedKernel.Data;
using Microsoft.AspNetCore.Identity;

namespace Cowos.Modules.Identity.Data;

/// <summary>Someone who works for a tenant (09 §3.1). The email is the sign-in name.</summary>
internal sealed class TenantUser : IdentityUser<Guid>, ITenantOwned
{
    public Guid TenantId { get; set; }

    public string Name { get; set; } = "";

    public TenantRole Role { get; set; }

    public bool IsActive { get; set; } = true;
}

internal sealed class TenantUserClaim : IdentityUserClaim<Guid>, ITenantOwned
{
    public Guid TenantId { get; set; }
}

internal sealed class TenantUserLogin : IdentityUserLogin<Guid>, ITenantOwned
{
    public Guid TenantId { get; set; }
}

internal sealed class TenantUserToken : IdentityUserToken<Guid>, ITenantOwned
{
    public Guid TenantId { get; set; }
}
