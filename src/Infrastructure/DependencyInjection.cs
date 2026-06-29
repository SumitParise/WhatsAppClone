using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using WhatsAppClone.Application.Interfaces;
using WhatsAppClone.Infrastructure.Cache;
using WhatsAppClone.Infrastructure.Security;
using WhatsAppClone.Infrastructure.Storage;

namespace WhatsAppClone.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructureServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton<IPasswordHasher, PasswordHasher>();
        services.AddSingleton<IJwtTokenGenerator, JwtTokenGenerator>();
        services.AddSingleton<IRedisCacheService, RedisCacheService>();
        services.AddScoped<IFileStorageService, LocalFileStorageService>();

        return services;
    }
}
