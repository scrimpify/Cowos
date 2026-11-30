using System.Reflection;
using AwesomeAssertions;
using Cowos.Api;
using Cowos.SharedKernel.Modules;
using NetArchTest.Rules;

namespace Cowos.ArchitectureTests;

/// <summary>
/// 08 §4: "No module reads another module's tables directly." Modules talk through another
/// module's public <c>Contracts</c> namespace or domain events, never its internals.
/// </summary>
public sealed class ModuleBoundaryTests
{
    private const string ModulePrefix = "Cowos.Modules.";

    private static readonly Assembly[] ModuleAssemblies = typeof(ModuleCatalog).Assembly
        .GetReferencedAssemblies()
        .Where(name => name.Name!.StartsWith(ModulePrefix, StringComparison.Ordinal))
        .Select(Assembly.Load)
        .OrderBy(a => a.GetName().Name, StringComparer.Ordinal)
        .ToArray();

    public static TheoryData<string> Modules => [.. ModuleAssemblies.Select(a => a.GetName().Name!)];

    [Theory]
    [MemberData(nameof(Modules))]
    public void Module_uses_other_modules_only_through_their_contracts(string module)
    {
        var assembly = ModuleAssemblies.Single(a => a.GetName().Name == module);
        var otherModulesInternals = ModuleAssemblies
            .Where(other => other != assembly)
            .SelectMany(other => other.GetTypes().Select(type => (Root: other.GetName().Name!, Type: type)))
            .Where(t => !(t.Type.Namespace ?? "").StartsWith($"{t.Root}.Contracts", StringComparison.Ordinal))
            .Select(t => t.Type.FullName!)
            .ToArray();

        otherModulesInternals.Should().NotBeEmpty("every module has at least its module class");

        var result = Types.InAssembly(assembly)
            .Should()
            .NotHaveDependencyOnAny(otherModulesInternals)
            .GetResult();

        result.IsSuccessful.Should().BeTrue(
            $"{module} must not use another module's internals; offending types: {string.Join(", ", result.FailingTypeNames ?? [])}");
    }

    [Fact]
    public void Shared_kernel_depends_on_no_module()
    {
        var result = Types.InAssembly(typeof(ICowosModule).Assembly)
            .ShouldNot()
            .HaveDependencyOn("Cowos.Modules")
            .GetResult();

        result.IsSuccessful.Should().BeTrue(string.Join(", ", result.FailingTypeNames ?? []));
    }

    [Fact]
    public void Every_module_project_is_registered_in_the_API_exactly_once()
    {
        var registered = ModuleCatalog.All.Select(m => m.GetType().Assembly.GetName().Name).ToArray();

        registered.Should().OnlyHaveUniqueItems();
        registered.Should().BeEquivalentTo(ModuleAssemblies.Select(a => a.GetName().Name));
        ModuleCatalog.All.Select(m => m.Name).Should().OnlyHaveUniqueItems();
    }
}
