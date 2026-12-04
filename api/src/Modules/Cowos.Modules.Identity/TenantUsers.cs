using Cowos.Modules.Identity.Contracts;
using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Cowos.Modules.Identity;

internal sealed class TenantUsers(
    UserManager<TenantUser> users, ITenantContext tenant, TenantDbSession session, TenantIdentityDbContext data)
    : ITenantUsers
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

        IdentityResult result;
        try
        {
            result = await session.AttemptAsync(() => users.CreateAsync(created, user.Password), cancellationToken);
        }
        catch (DbUpdateException refused) when (refused.InnerException is PostgresException
        {
            SqlState: PostgresErrorCodes.UniqueViolation,
            TableName: "tenant_user",
        })
        {
            // Identity looks for a duplicate under row-level security, so it sees this tenant only.
            data.Entry(created).State = EntityState.Detached;
            throw new InvalidOperationException("That email address already has an account.", refused);
        }

        return result.Succeeded
            ? created.Id
            : throw new InvalidOperationException(string.Join(" ", result.Errors.Select(e => e.Description)));
    }
}
