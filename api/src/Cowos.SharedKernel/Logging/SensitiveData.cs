using System.Text.RegularExpressions;

namespace Cowos.SharedKernel.Logging;

/// <summary>
/// What must not reach a log (NFR-OBS-01): one-time codes, tokens, secrets and full phone
/// numbers or email addresses.
/// </summary>
internal static partial class SensitiveData
{
    public const string Hidden = "***";

    /// <summary>A property that holds a secret, whatever its value looks like.</summary>
    public static bool IsSecretName(string name) => SecretName().IsMatch(name);

    public static bool IsPhoneName(string name) => PhoneName().IsMatch(name);

    /// <summary>Keeps enough of a phone number to tell two apart.</summary>
    public static string MaskPhoneValue(string value) => value.Length > 4 ? Hidden + value[^2..] : Hidden;

    /// <summary>Masks anything inside free text that looks like personal data or a secret.</summary>
    public static string Mask(string text)
    {
        text = Email().Replace(text, $"{Hidden}@$1");
        text = Phone().Replace(text, match => MaskPhoneValue(match.Value));
        text = BearerToken().Replace(text, $"Bearer {Hidden}");
        text = JsonWebToken().Replace(text, Hidden);
        return Assignment().Replace(text, $"$1={Hidden}");
    }

    [GeneratedRegex("password|secret|token$|authorization|cookie|apikey|connectionstring|^otp|otp$", RegexOptions.IgnoreCase)]
    private static partial Regex SecretName();

    [GeneratedRegex("phone|mobile", RegexOptions.IgnoreCase)]
    private static partial Regex PhoneName();

    [GeneratedRegex(@"[\p{L}\p{N}._%+'&-]+@([\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+)")]
    private static partial Regex Email();

    // Indian mobile numbers: ten digits, spaced or hyphenated any way, with or without 0, +91
    // or (+91) in front. The guards keep ids and GUID parts out.
    [GeneratedRegex(@"(?<![\w-])(?:(?:\(\+?91\)|\+?91|0)[ -]?)?[6-9](?:[ -]?\d){9}(?![\w-])")]
    private static partial Regex Phone();

    [GeneratedRegex(@"Bearer\s+[A-Za-z0-9._~+/=-]+", RegexOptions.IgnoreCase)]
    private static partial Regex BearerToken();

    [GeneratedRegex(@"\beyJ[A-Za-z0-9_-]+(?:\.[A-Za-z0-9_-]*){2,4}")]
    private static partial Regex JsonWebToken();

    // "password=..." in a connection string, "code=..." in a query string.
    [GeneratedRegex(
        @"\b(password|pwd|client_secret|access_token|refresh_token|code_verifier|code|token|otp)=(?:'(?:[^']|'')*'|""[^""]*""|[^;&\s'""]+)",
        RegexOptions.IgnoreCase)]
    private static partial Regex Assignment();
}
