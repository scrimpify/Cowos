namespace Cowos.SharedKernel.Tenancy;

/// <summary>The tenant this unit of work (API request or job step) belongs to (08 §5.2, R3).</summary>
public interface ITenantContext
{
    Guid? TenantId { get; }
}

/// <summary>
/// Set once per scope, from the verified host or a signed token, never from anything the
/// client can choose.
/// </summary>
public sealed class TenantContext : ITenantContext
{
    public Guid? TenantId { get; private set; }

    public void Use(Guid tenantId)
    {
        if (tenantId == Guid.Empty)
        {
            throw new ArgumentException("A tenant id cannot be empty.", nameof(tenantId));
        }

        if (TenantId is { } current && current != tenantId)
        {
            throw new InvalidOperationException("This unit of work already belongs to another tenant.");
        }

        TenantId = tenantId;
    }
}
