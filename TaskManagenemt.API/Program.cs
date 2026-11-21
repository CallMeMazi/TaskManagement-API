using Microsoft.OpenApi;
using Scalar.AspNetCore;
using Serilog;
using TaskManagement.Application.Registration;
using TaskManagement.Common.Settings;
using TaskManagement.Infrastructure.Registration;
using TaskManagement.WebConfig.Registeration;

var builder = WebApplication.CreateBuilder(args);

// Register System Configs And Services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi(options =>
{
    options.AddDocumentTransformer((document, context, cancellationToken) =>
    {
        document.Components ??= new();
        document.Components.SecuritySchemes ??= new Dictionary<string, IOpenApiSecurityScheme>();

        document.Components.SecuritySchemes["Bearer"] = new OpenApiSecurityScheme
        {
            Type = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT"
        };

        return Task.CompletedTask;
    });
});

// Register All Configs And Services In Layers
builder.Services.RegisterAllApplicationLayerConfiguration()
    .RegisterAllInfrastructureLayerConfiguration(builder.Configuration);

var appSettings = builder.Configuration.GetSection("AppSettings").Get<AppSettings>()
    ?? throw new InvalidOperationException("The 'AppSettings' configuration section was not found.");

builder.Services.RegisterJwtBearer(appSettings);
builder.Services.RegisterExceptionHandlersAndServices();
builder.Host.RegisterSerilog(builder.Services);

var app = builder.Build();

app.Services.CompileAutoMapperConfiguration();
app.UseApplicationExceptionHandler();

// System Midlewares
app.MapOpenApi();
app.MapScalarApiReference();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
try
{
    app.Run();
}
finally
{
    Log.CloseAndFlush();
}
