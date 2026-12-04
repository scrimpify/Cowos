namespace Cowos.SharedKernel.Data;

/// <summary>An entity stored in a table with a <c>tenant_id</c> column (08 §5.2).</summary>
public interface ITenantOwned
{
    Guid TenantId { get; }
}
