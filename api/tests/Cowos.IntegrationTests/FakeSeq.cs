using System.Collections.Concurrent;
using System.Text.Json;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

namespace Cowos.IntegrationTests;

/// <summary>Takes the events a host sends to Seq, so a test can read exactly what left it.</summary>
public sealed class FakeSeq : IAsyncDisposable
{
    private readonly WebApplication _app;
    private readonly ConcurrentQueue<string> _bodies;

    private FakeSeq(WebApplication app, ConcurrentQueue<string> bodies)
    {
        _app = app;
        _bodies = bodies;
    }

    public string Url => _app.Urls.First();

    /// <summary>Everything received, as sent.</summary>
    public string Raw => string.Join('\n', _bodies);

    public IReadOnlyList<JsonElement> Events =>
    [
        .. Raw.Split('\n', StringSplitOptions.RemoveEmptyEntries)
            .Select(line => JsonSerializer.Deserialize<JsonElement>(line)),
    ];

    /// <summary>Events are sent in batches, so a test waits for the one it expects.</summary>
    public async Task WaitForAsync(string text, CancellationToken cancellationToken)
    {
        for (var attempt = 0; attempt < 150 && !Raw.Contains(text, StringComparison.Ordinal); attempt++)
        {
            await Task.Delay(100, cancellationToken);
        }
    }

    public static async Task<FakeSeq> StartAsync(int status = StatusCodes.Status201Created)
    {
        var builder = WebApplication.CreateSlimBuilder();
        builder.WebHost.UseUrls("http://127.0.0.1:0");
        builder.Logging.ClearProviders();
        var app = builder.Build();
        var bodies = new ConcurrentQueue<string>();
        app.MapPost("/{**path}", async (HttpRequest request) =>
        {
            using var reader = new StreamReader(request.Body);
            bodies.Enqueue(await reader.ReadToEndAsync());
            return Results.Json(new { MinimumLevelAccepted = (string?)null }, statusCode: status);
        });
        await app.StartAsync();
        return new FakeSeq(app, bodies);
    }

    public ValueTask DisposeAsync() => _app.DisposeAsync();
}
