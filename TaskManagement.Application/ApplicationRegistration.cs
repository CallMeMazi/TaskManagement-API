using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using System.Reflection;
using TaskManagement.Application.Features.User.Command.CreateUser;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Pipelines;
using TaskManagement.Application.Services.WriteServices;
using TaskManagement.Domain.Interface.Services;
using TaskManagement.Domain.Services;

namespace TaskManagement.Application;

public static class ApplicationRegistration
{
    // Support in .net 10
    extension(IServiceCollection services)
    {
        public IServiceCollection RegisterAllApplicationLayerConfiguration()
            => services.RegisterAppServices()
            .RegisterDomainServices()
            .RegisterAutoMapper()
            .RegisterMediatR()
            .RegisterFluentValidation();
    }
    extension(IServiceProvider serviceProvider)
    {
        public void CompileAutoMapperConfiguration()
        {
            using var scope = serviceProvider.CreateScope();
            var configProvider = scope.ServiceProvider.GetRequiredService<AutoMapper.IConfigurationProvider>();
            configProvider.CompileMappings();
            configProvider.AssertConfigurationIsValid();
        }
    }

    private static IServiceCollection RegisterAppServices(this IServiceCollection services)
    {
        services.AddScoped<IUserWriteService, UserWriteService>();
        services.AddScoped<IUserTokenWriteService, UserTokenWriteService>();
        services.AddScoped<IOrganizationWriteService, OrganizationWriteService>();
        services.AddScoped<IInvitationWriteService, InvitationWriteService>();
        services.AddScoped<IProjectWriteService, ProjectWriteService>();
        services.AddScoped<ITaskWriteService, TaskWriteService>();
        services.AddScoped<ITaskInfoWriteService, TaskInfoWriteService>();

        return services;
    }
    private static IServiceCollection RegisterDomainServices(this IServiceCollection services)
    {
        services.AddScoped<IUserDomainService, UserDomainService>();
        services.AddScoped<IUserTokenDomainService, UserTokenDomainService>();
        services.AddScoped<IOrganizationDomainService, OrganizationDomainService>();
        services.AddScoped<IInvitationDomainService, InvitationDomainService>();
        services.AddScoped<IProjectDomainService, ProjectDomainService>();
        services.AddScoped<ITaskDomainService, TaskDomainService>();

        return services;
    }
    private static IServiceCollection RegisterAutoMapper(this IServiceCollection services)
    {
        services.AddAutoMapper(cfg => { }, [Assembly.Load("TaskManagement.Application")]);

        return services;
    }
    private static IServiceCollection RegisterMediatR(this IServiceCollection services)
    {
        services.AddMediatR(cfg =>
        {
            cfg.RegisterServicesFromAssembly(Assembly.GetExecutingAssembly());

            // Add Pipeline Behavior
            cfg.AddOpenBehavior(typeof(PerformanceBehavior<,>));
            cfg.AddOpenBehavior(typeof(ValidationBehavior<,>));
            cfg.AddOpenBehavior(typeof(TransactionBehavior<,>));
        });

        return services;
    }
    private static IServiceCollection RegisterFluentValidation(this IServiceCollection services)
    {
        services.AddValidatorsFromAssemblyContaining<CreateUserValidator>();

        return services;
    }
}
