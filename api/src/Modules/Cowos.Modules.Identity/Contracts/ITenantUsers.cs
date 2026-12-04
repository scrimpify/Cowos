namespace Cowos.Modules.Identity.Contracts;

public enum TenantRole
{
    Owner,
    Manager,
    Staff,
}

public sealed record NewTenantUser(string Email, string Name, string Password, TenantRole Role);

/// <summary>Tenant users, for other modules (sign-up creates the Owner, FR-MW-005).</summary>
public interface ITenantUsers
{
    /// <summary>Adds a user to the current tenant, inside the caller's tenant transaction.</summary>
    /// <returns>The new user's id.</returns>
    /// <exception cref="InvalidOperationException">The email or password was refused.</exception>
    Task<Guid> CreateAsync(NewTenantUser user, CancellationToken cancellationToken);
}
