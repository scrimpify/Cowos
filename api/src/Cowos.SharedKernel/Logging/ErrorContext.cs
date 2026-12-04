using Serilog.Core;
using Serilog.Events;

namespace Cowos.SharedKernel.Logging;

/// <summary>
/// An error is usually logged after the request or job step it broke has ended, when the log
/// context no longer names the tenant. So the names are kept on the exception and added to any
/// event that carries it.
/// </summary>
internal sealed class ErrorContext : ILogEventEnricher
{
    private const string Key = "Cowos.LogContext";

    /// <summary>Keeps what was known closest to the failure.</summary>
    public static void Remember(Exception error, IEnumerable<(string Name, object Value)> who)
    {
        if (!error.Data.Contains(Key))
        {
            error.Data[Key] = who.ToArray();
        }
    }

    public void Enrich(LogEvent logEvent, ILogEventPropertyFactory propertyFactory)
    {
        // The error may have been wrapped on its way to whoever logs it.
        for (var error = logEvent.Exception; error is not null; error = error.InnerException)
        {
            if (error.Data[Key] is (string Name, object Value)[] who)
            {
                foreach (var (name, value) in who)
                {
                    logEvent.AddPropertyIfAbsent(propertyFactory.CreateProperty(name, value));
                }

                return;
            }
        }
    }
}
