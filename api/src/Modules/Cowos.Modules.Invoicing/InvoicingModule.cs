using Cowos.SharedKernel.Modules;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Cowos.Modules.Invoicing;

/// <summary>Invoice series, invoices, credit notes, PDFs and GST calculation. (08 §4)</summary>
public sealed class InvoicingModule : ICowosModule
{
    public string Name => "Invoicing";

    public void AddServices(IServiceCollection services, IConfiguration configuration)
    {
    }

    public void MapEndpoints(IEndpointRouteBuilder endpoints)
    {
    }
}
