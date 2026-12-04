using Cowos.Modules.Identity.Data;
using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace Cowos.Modules.Identity.Authentication;

/// <summary>Checks an email and password, counting failures towards lockout (NFR-SEC-02).</summary>
internal sealed class SignInService(
    IServiceScopeFactory scopes,
    NpgsqlDataSource dataSource,
    ILookupNormalizer normalizer,
    IPasswordHasher<TenantUser> hasher)
{
    /// <summary>Verified when no account matches, so an unknown email takes as long as a wrong password.</summary>
    private static readonly string NobodysHash =
        new PasswordHasher<TenantUser>().HashPassword(new TenantUser(), Guid.NewGuid().ToString());

    /// <param name="requestTenant">The tenant of the host the request arrived on, if any.</param>
    public async Task<TenantUser?> CheckAsync(
        string email, string password, Guid? requestTenant, CancellationToken cancellationToken)
    {
        var normalizedEmail = normalizer.NormalizeEmail(email);
        var tenantId = await FindTenantAsync(normalizedEmail, cancellationToken);
        if (tenantId is null || (requestTenant is not null && requestTenant != tenantId))
        {
            hasher.VerifyHashedPassword(new TenantUser(), NobodysHash, password);
            return null;
        }

        await using var scope = scopes.CreateAsyncScope();
        scope.ServiceProvider.GetRequiredService<TenantContext>().Use(tenantId.Value);
        var session = scope.ServiceProvider.GetRequiredService<TenantDbSession>();
        await session.BeginAsync(cancellationToken);

        // Attempts on one account take turns, so parallel guesses cannot slip past the count.
        await using (var turn = new NpgsqlCommand(
            "SELECT 1 FROM tenant_user WHERE normalized_email = @email FOR UPDATE", session.Connection))
        {
            turn.Parameters.AddWithValue("email", normalizedEmail);
            await turn.ExecuteNonQueryAsync(cancellationToken);
        }

        var users = scope.ServiceProvider.GetRequiredService<UserManager<TenantUser>>();
        var user = await users.FindByEmailAsync(email);
        if (user is null || !user.IsActive || await users.IsLockedOutAsync(user))
        {
            hasher.VerifyHashedPassword(new TenantUser(), NobodysHash, password);
            return null;
        }

        var correct = await users.CheckPasswordAsync(user, password);
        var recorded = correct
            ? await users.ResetAccessFailedCountAsync(user)
            : await users.AccessFailedAsync(user);
        if (!recorded.Succeeded)
        {
            return null;
        }

        await session.CommitAsync(cancellationToken);
        return correct ? user : null;
    }

    /// <summary>
    /// Sign-in starts before any tenant is known. The transaction names the one email it is
    /// looking up, and the <c>sign_in_lookup</c> policy shows that row and no other.
    /// </summary>
    private async Task<Guid?> FindTenantAsync(string normalizedEmail, CancellationToken cancellationToken)
    {
        await using var connection = await dataSource.OpenConnectionAsync(cancellationToken);
        await using var transaction = await connection.BeginTransactionAsync(cancellationToken);

        await using var declare = new NpgsqlCommand("SELECT set_config('app.lookup_email', @email, true)", connection, transaction);
        declare.Parameters.AddWithValue("email", normalizedEmail);
        await declare.ExecuteNonQueryAsync(cancellationToken);

        await using var find = new NpgsqlCommand(
            "SELECT tenant_id FROM tenant_user WHERE normalized_email = @email", connection, transaction);
        find.Parameters.AddWithValue("email", normalizedEmail);
        return await find.ExecuteScalarAsync(cancellationToken) as Guid?;
    }
}
