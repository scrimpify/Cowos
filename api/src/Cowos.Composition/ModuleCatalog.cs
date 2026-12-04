using Cowos.Modules.Audit;
using Cowos.Modules.Booking;
using Cowos.Modules.Crm;
using Cowos.Modules.Domains;
using Cowos.Modules.Identity;
using Cowos.Modules.Inventory;
using Cowos.Modules.Invoicing;
using Cowos.Modules.Notifications;
using Cowos.Modules.Payments;
using Cowos.Modules.PlatformAdmin;
using Cowos.Modules.PlatformBilling;
using Cowos.Modules.Promotions;
using Cowos.Modules.Reporting;
using Cowos.Modules.Sites;
using Cowos.Modules.Tenancy;
using Cowos.SharedKernel.Modules;

namespace Cowos.Composition;

/// <summary>Every module the API and the worker host, in the order of 08 §4 (Memberships is P2, after launch).</summary>
public static class ModuleCatalog
{
    public static IReadOnlyList<ICowosModule> All { get; } =
    [
        new IdentityModule(),
        new TenancyModule(),
        new SitesModule(),
        new DomainsModule(),
        new InventoryModule(),
        new BookingModule(),
        new PaymentsModule(),
        new InvoicingModule(),
        new CrmModule(),
        new PromotionsModule(),
        new NotificationsModule(),
        new PlatformBillingModule(),
        new PlatformAdminModule(),
        new AuditModule(),
        new ReportingModule(),
    ];
}
