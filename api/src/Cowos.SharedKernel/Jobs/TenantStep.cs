using Cowos.SharedKernel.Data;
using Cowos.SharedKernel.Logging;
using Cowos.SharedKernel.Tenancy;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.SharedKernel.Jobs;

/// <summary>
/// One step of a job for one tenant (08 §12, R3): its own scope and explicit transaction, the
/// tenant set first, committed only if the step succeeds. A job that visits many tenants runs
/// one step for each.
/// </summary>
public sealed class TenantStep(IServiceScopeFactory scopes)
{
    public async Task RunAsync(Guid tenantId, Func<IServiceProvider, CancellationToken, Task> step, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(step);

        using var tenantInLogs = CowosLogging.ForTenant(tenantId);
        try
        {
            await using var scope = scopes.CreateAsyncScope();
            scope.ServiceProvider.GetRequiredService<TenantContext>().Use(tenantId);
            var session = scope.ServiceProvider.GetRequiredService<TenantDbSession>();
            await session.BeginAsync(cancellationToken);
            await step(scope.ServiceProvider, cancellationToken);
            await session.CommitAsync(cancellationToken);
        }
        catch (Exception error)
        {
            CowosLogging.RememberTenant(error, tenantId);
            throw;
        }
    }
}
