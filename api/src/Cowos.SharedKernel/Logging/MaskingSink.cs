using System.Globalization;
using Serilog.Core;
using Serilog.Events;
using Serilog.Parsing;

namespace Cowos.SharedKernel.Logging;

/// <summary>
/// Stands in front of every destination and passes on a masked copy of each event: its
/// properties, the words of its message and its exception.
/// </summary>
internal sealed class MaskingSink(ILogEventSink next) : ILogEventSink, IDisposable, IAsyncDisposable
{
    public void Emit(LogEvent logEvent) => next.Emit(new LogEvent(
        logEvent.Timestamp,
        logEvent.Level,
        logEvent.Exception is { } exception ? new MaskedException(exception) : null,
        new MessageTemplate(logEvent.MessageTemplate.Tokens.Select(Mask)),
        logEvent.Properties.Select(property => new LogEventProperty(property.Key, Mask(property.Key, property.Value))),
        logEvent.TraceId ?? default,
        logEvent.SpanId ?? default));

    public void Dispose() => (next as IDisposable)?.Dispose();

    public async ValueTask DisposeAsync()
    {
        if (next is IAsyncDisposable asynchronous)
        {
            await asynchronous.DisposeAsync();
        }
        else
        {
            Dispose();
        }
    }

    private static MessageTemplateToken Mask(MessageTemplateToken token)
        => token is TextToken text ? new TextToken(SensitiveData.Mask(text.Text)) : token;

    private static LogEventPropertyValue Mask(string name, LogEventPropertyValue value)
    {
        if (SensitiveData.IsSecretName(name))
        {
            return new ScalarValue(SensitiveData.Hidden);
        }

        return value switch
        {
            ScalarValue scalar => Mask(name, scalar),
            SequenceValue sequence => new SequenceValue(sequence.Elements.Select(item => Mask(name, item))),
            StructureValue structure => new StructureValue(
                structure.Properties.Select(p => new LogEventProperty(p.Name, Mask(p.Name, p.Value))), structure.TypeTag),
            DictionaryValue dictionary => Mask(name, dictionary),
            _ => new ScalarValue(SensitiveData.Hidden),
        };
    }

    /// <summary>Keys can be personal data too. Two that mask to the same text stay two entries.</summary>
    private static DictionaryValue Mask(string name, DictionaryValue dictionary)
    {
        var used = new HashSet<object?>();
        return new DictionaryValue(dictionary.Elements.Select(pair =>
        {
            var key = Mask(name, pair.Key);
            for (var n = 2; !used.Add(key.Value); n++)
            {
                key = new ScalarValue($"{Mask(name, pair.Key).Value} ({n.ToString(CultureInfo.InvariantCulture)})");
            }

            return KeyValuePair.Create(key, Mask(pair.Key.Value?.ToString() ?? name, pair.Value));
        }).ToList());
    }

    private static ScalarValue Mask(string name, ScalarValue scalar)
    {
        var number = scalar.Value is byte or short or int or long or uint or ulong or float or double or decimal;
        var text = Convert.ToString(scalar.Value, CultureInfo.InvariantCulture) ?? "";
        // A phone number may arrive as a number. Short ones, such as a count of phones, stay.
        if (number && SensitiveData.IsPhoneName(name) && text.Count(char.IsAsciiDigit) >= 7)
        {
            return new ScalarValue(SensitiveData.MaskPhoneValue(text));
        }

        // Values that cannot carry personal data keep their type, so Seq can compare them.
        if (number || scalar.Value is null or bool or Guid or DateTime or DateTimeOffset or TimeSpan or Enum)
        {
            return scalar;
        }

        return new ScalarValue(SensitiveData.IsPhoneName(name)
            ? SensitiveData.MaskPhoneValue(text)
            : SensitiveData.Mask(text));
    }

    /// <summary>An exception as it will be written: its text, masked.</summary>
    private sealed class MaskedException(Exception original) : Exception(SensitiveData.Mask(original.Message))
    {
        private readonly string _text = SensitiveData.Mask(original.ToString());

        public override string ToString() => _text;
    }
}
