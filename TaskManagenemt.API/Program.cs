using Microsoft.OpenApi;
using Scalar.AspNetCore;
using System.Text.Json.Serialization;
using Serilog;
using TaskManagement.Common.Settings;
using TaskManagement.WebConfig.Registeration;
using TaskManagement.WebConfig.Serialization;
using TaskManagement.Infrastructure;
using TaskManagement.Application;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers().AddJsonOptions(options =>
{
    options.JsonSerializerOptions.Converters.Add(new LongAsStringJsonConverter());
    options.JsonSerializerOptions.Converters.Add(new NullableLongAsStringJsonConverter());
    options.JsonSerializerOptions.NumberHandling = JsonNumberHandling.AllowReadingFromString;
});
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

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddPolicy("Frontend", policy =>
    {
        if (allowedOrigins.Length > 0)
            policy.WithOrigins(allowedOrigins);

        policy.AllowAnyHeader().AllowAnyMethod();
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
app.MapOpenApi();
app.MapScalarApiReference();
app.UseCors("Frontend"); 
if (!app.Environment.IsDevelopment())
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