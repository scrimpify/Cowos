namespace Cowos.SharedKernel.Tenancy;

/// <summary>Which tenant a public hostname belongs to (08 §6). Implemented by the Domains module.</summary>
public interface IHostTenantDirectory
{
    Task<Guid?> FindTenantAsync(string hostname, CancellationToken cancellationToken);
}
