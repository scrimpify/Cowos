namespace Cowos.Modules.Tenancy.Data;

/// <summary>A coworking business (09 §3.1). Week 2 adds the rest of its fields.</summary>
internal sealed class Tenant
{
    public Guid Id { get; init; } = Guid.CreateVersion7();

    public required string Slug { get; set; }

    public required string BrandName { get; set; }
}
