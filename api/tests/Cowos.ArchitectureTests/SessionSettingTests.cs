using System.Text.RegularExpressions;
using AwesomeAssertions;

namespace Cowos.ArchitectureTests;

/// <summary>
/// NFR-MT-09, R3: no session-level SET anywhere in the API. A setting that outlives its
/// transaction can reach whoever borrows the pooled connection next.
/// </summary>
public sealed partial class SessionSettingTests
{
    [GeneratedRegex(
        """set_config\s*\([^;]*?,\s*false\s*\)|\bSET\s+SESSION\b|(?:"|;)\s*SET\s+(?!LOCAL\b|CONSTRAINTS\b|TRANSACTION\b)[a-z_]+(?:\.[a-z_]+)?\s*(?:=|\bTO\b)""",
        RegexOptions.IgnoreCase)]
    private static partial Regex SessionSetting();

    [Fact]
    public void No_source_file_sets_anything_for_a_whole_session()
    {
        var source = Path.Combine(SolutionFolder(), "src");
        var files = Directory.EnumerateFiles(source, "*.cs", SearchOption.AllDirectories)
            .Where(file => !file.Split(Path.DirectorySeparatorChar).Any(part => part is "bin" or "obj"))
            .ToArray();
        files.Should().NotBeEmpty();

        var offenders = files.Where(file => SessionSetting().IsMatch(File.ReadAllText(file)));

        offenders.Should().BeEmpty("use set_config(name, value, true) or SET LOCAL inside the tenant transaction");
    }

    [Theory]
    [InlineData("\"SET app.tenant_id = 'x'\"")]
    [InlineData("\"set search_path to tenant_a\"")]
    [InlineData("\"SELECT 1; SET ROLE = admin\"")]
    [InlineData("\"SET SESSION app.tenant_id = 'x'\"")]
    [InlineData("\"SELECT set_config('app.tenant_id', @id, false)\"")]
    public void The_rule_catches_session_settings(string code)
        => SessionSetting().IsMatch(code).Should().BeTrue();

    [Theory]
    [InlineData("\"SELECT set_config('app.tenant_id', @id, true)\"")]
    [InlineData("\"SET LOCAL app.tenant_id = 'x'\"")]
    [InlineData("\"UPDATE wallet SET balance = 0\"")]
    public void The_rule_allows_transaction_settings_and_updates(string code)
        => SessionSetting().IsMatch(code).Should().BeFalse();

    private static string SolutionFolder()
    {
        var folder = new DirectoryInfo(AppContext.BaseDirectory);
        while (folder is not null && !File.Exists(Path.Combine(folder.FullName, "Cowos.slnx")))
        {
            folder = folder.Parent;
        }

        return folder?.FullName ?? throw new InvalidOperationException("Cowos.slnx was not found above the test binaries.");
    }
}
