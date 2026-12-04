using Cowos.SharedKernel.Data;

namespace Cowos.Modules.Domains.Data;

/// <summary>A hostname a tenant serves on (09 §3.2). Week 7 adds verification and certificates.</summary>
internal sealed class Domain : ITenantOwned
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required Guid TenantId { get; init; }

    public required string Hostname { get; set; }

    public required string Status { get; set; }
}
