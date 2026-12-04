using System.Globalization;
using System.Reflection;
using System.Text.RegularExpressions;
using Cowos.SharedKernel.Tenancy;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Serilog;
using Serilog.Configuration;
using Serilog.Context;
using Serilog.Core;
using Serilog.Debugging;
using Serilog.Events;
using Serilog.Extensions.Hosting;
using Serilog.Extensions.Logging;
using Serilog.Formatting.Compact;

namespace Cowos.SharedKernel.Logging;

/// <summary>
/// Structured logs for both hosts, written to the console and sent to Seq (NFR-OBS-01, D17).
/// Everything is masked first. The console copy is what CloudWatch archives.
/// </summary>
public static partial class CowosLogging
{
    /// <summary>Where Seq takes events. Without it, logs only go to the console.</summary>
    public const string ServerUrlKey = "Cowos:Seq:ServerUrl";

    public const string ApiKeyKey = "Cowos:Seq:ApiKey";

    private const string TenantId = "TenantId";
    private const string UserId = "UserId";

    /// <summary>When each kind of logging problem was last reported.</summary>
    private static readonly Dictionary<string, long> Reported = [];

    public static IServiceCollection AddCowosLogging(this IServiceCollection services, string application)
    {
        // Serilog reports its own failures, such as Seq refusing events, only if asked to.
        SelfLog.Enable(ReportLoggingProblem);
        // Each host has its own logger, never the static one: tests run several hosts in one
        // process. The container disposes it, which sends what is still waiting.
        services.AddSingleton(provider => new HostLogger(Create(
            provider.GetRequiredService<IConfiguration>(),
            provider.GetRequiredService<IHostEnvironment>(),
            application)));
        services.AddSingleton<ILoggerFactory>(provider => new SerilogLoggerFactory(provider.GetRequiredService<HostLogger>().Logger));
        services.AddSingleton(provider => new DiagnosticContext(provider.GetRequiredService<HostLogger>().Logger));
        services.AddSingleton<IDiagnosticContext>(provider => provider.GetRequiredService<DiagnosticContext>());
        return services;
    }

    /// <summary>One event for each request. Health checks are left out.</summary>
    public static void UseCowosRequestLogging(this IApplicationBuilder app)
        => app.UseSerilogRequestLogging(options =>
        {
            options.Logger = app.ApplicationServices.GetRequiredService<HostLogger>().Logger;
            options.GetLevel = (context, _, exception) => context.Request.Path.Value is "/healthz" or "/readyz"
                ? LogEventLevel.Verbose
                : exception is not null || context.Response.StatusCode >= StatusCodes.Status500InternalServerError
                    ? LogEventLevel.Error
                    : LogEventLevel.Information;
            options.EnrichDiagnosticContext = (diagnostics, context) =>
            {
                // The exception handler clears the endpoint, but keeps the one that failed.
                var endpoint = context.Features.Get<IExceptionHandlerFeature>()?.Endpoint ?? context.GetEndpoint();
                if ((endpoint as RouteEndpoint)?.RoutePattern.RawText is { } route)
                {
                    diagnostics.Set("Route", route);
                }

                foreach (var (name, value) in Who(context))
                {
                    diagnostics.Set(name, value);
                }
            };
        });

    /// <summary>
    /// Names the tenant and user on everything logged while a request is handled. Goes after
    /// both are known.
    /// </summary>
    public static void UseCowosLogContext(this IApplicationBuilder app)
        => app.Use(async (context, next) =>
        {
            var who = Who(context).ToList();
            var pushed = who.Select(one => LogContext.PushProperty(one.Name, one.Value)).ToList();
            try
            {
                await next(context);
            }
            catch (Exception error)
            {
                ErrorContext.Remember(error, who);
                throw;
            }
            finally
            {
                for (var i = pushed.Count - 1; i >= 0; i--)
                {
                    pushed[i].Dispose();
                }
            }
        });

    /// <summary>Names the tenant on everything logged until the result is disposed.</summary>
    internal static IDisposable ForTenant(Guid tenantId) => LogContext.PushProperty(TenantId, tenantId);

    /// <summary>Names the tenant on an error that will be logged elsewhere.</summary>
    internal static void RememberTenant(Exception error, Guid tenantId)
        => ErrorContext.Remember(error, [(TenantId, tenantId)]);

    /// <summary>Ids only: names and addresses never go into a log.</summary>
    private static IEnumerable<(string Name, object Value)> Who(HttpContext context)
    {
        if (context.RequestServices.GetService<ITenantContext>()?.TenantId is { } tenantId)
        {
            yield return (TenantId, tenantId);
        }

        if (Guid.TryParse(context.User.FindFirst("sub")?.Value, out var userId))
        {
            yield return (UserId, userId);
        }
    }

    /// <summary>
    /// To standard error, so CloudWatch has it. Each kind of problem once a minute and without its
    /// stack trace, so that a Seq that is down neither fills it nor hides a different problem.
    /// </summary>
    private static void ReportLoggingProblem(string message)
    {
        // Serilog starts with the time, then what happened, then the exception, if any.
        var lines = message.Split('\n', 3, StringSplitOptions.TrimEntries);
        var what = lines[0][(lines[0].IndexOf(' ', StringComparison.Ordinal) + 1)..];
        var why = lines.Length > 1 ? lines[1] : "";
        var kind = Digits().Replace(why.Length > 0 ? why : what, "");
        var now = Environment.TickCount64;
        lock (Reported)
        {
            if (Reported.TryGetValue(kind, out var last) && now - last < 60_000)
            {
                return;
            }

            if (Reported.Count >= 100)
            {
                Reported.Clear();
            }

            Reported[kind] = now;
        }

        var text = SensitiveData.Mask($"{what} {why}".Trim());
        Console.Error.WriteLine($"Logging problem: {text[..Math.Min(text.Length, 500)]}");
    }

    [GeneratedRegex(@"\d+")]
    private static partial Regex Digits();

    private static Logger Create(IConfiguration configuration, IHostEnvironment environment, string application)
        => new LoggerConfiguration()
            .MinimumLevel.Information()
            // These log requests, SQL and protocol messages in full at Information.
            .MinimumLevel.Override("Microsoft.AspNetCore", LogEventLevel.Warning)
            .MinimumLevel.Override("Microsoft.EntityFrameworkCore", LogEventLevel.Warning)
            .MinimumLevel.Override("OpenIddict", LogEventLevel.Warning)
            .MinimumLevel.Override("System.Net.Http", LogEventLevel.Warning)
            .ReadFrom.Configuration(configuration)
            .Enrich.FromLogContext()
            .Enrich.With<ErrorContext>()
            .Enrich.WithProperty("Application", application)
            .Enrich.WithProperty("Environment", environment.EnvironmentName)
            .Enrich.WithProperty("Version", Assembly.GetEntryAssembly()
                ?.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion ?? "unknown")
            .WriteTo.Sink(LoggerSinkConfiguration.Wrap(
                inner => new MaskingSink(inner),
                destinations => Destinations(destinations, configuration, environment)))
            .CreateLogger();

    private sealed class HostLogger(Logger logger) : IDisposable
    {
        public Logger Logger { get; } = logger;

        public void Dispose() => Logger.Dispose();
    }

    private static void Destinations(LoggerSinkConfiguration writeTo, IConfiguration configuration, IHostEnvironment environment)
    {
        if (environment.IsDevelopment())
        {
            writeTo.Console(formatProvider: CultureInfo.InvariantCulture);
        }
        else
        {
            writeTo.Console(new RenderedCompactJsonFormatter());
        }

        if (configuration[ServerUrlKey] is { Length: > 0 } server)
        {
            writeTo.Seq(server, apiKey: configuration[ApiKeyKey], formatProvider: CultureInfo.InvariantCulture);
        }
    }
}
