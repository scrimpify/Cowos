using Cowos.Modules.Identity.Contracts;
using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Identity;

namespace Cowos.Modules.Identity;

internal sealed class TenantUsers(UserManager<TenantUser> users, ITenantContext tenant) : ITenantUsers
{
    public async Task<Guid> CreateAsync(NewTenantUser user, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(user);
        cancellationToken.ThrowIfCancellationRequested();

        var created = new TenantUser
        {
            Id = Guid.CreateVersion7(),
            TenantId = tenant.TenantId ?? throw new InvalidOperationException("No tenant is set for this unit of work."),
            Email = user.Email,
            UserName = user.Email,
            Name = user.Name,
            Role = user.Role,
        };

        var result = await users.CreateAsync(created, user.Password);
        return result.Succeeded
            ? created.Id
            : throw new InvalidOperationException(string.Join(" ", result.Errors.Select(e => e.Description)));
    }
}
