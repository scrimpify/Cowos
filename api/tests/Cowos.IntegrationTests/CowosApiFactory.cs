using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;

namespace Cowos.IntegrationTests;

/// <summary>The real API host, pointed at the test run's PostgreSQL container.</summary>
public sealed class CowosApiFactory(
    string connectionString, string? originSecret = null, string? issuer = null, string? seqUrl = null) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:Cowos", connectionString);
        builder.UseSetting("Cowos:OriginSecret", originSecret);
        builder.UseSetting("Cowos:Auth:EphemeralKeys", "true");
        builder.UseSetting("Cowos:Auth:Issuer", issuer);
        builder.UseSetting("Cowos:Seq:ServerUrl", seqUrl);
    }
}
