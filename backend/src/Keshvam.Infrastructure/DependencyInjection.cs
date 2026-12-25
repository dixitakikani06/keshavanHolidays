using Keshvam.Infrastructure.Persistence;
using Keshvam.Infrastructure.Persistence.Seed;
using Keshvam.Infrastructure.Security;
using Keshvam.Infrastructure.Storage;
using Microsoft.Extensions.DependencyInjection;

namespace Keshvam.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection s, string connectionString, string uploadsPath)
    {
        s.AddDbContext<AppDbContext>(o => o.UseSqlServer(connectionString, sql =>
            sql.EnableRetryOnFailure(3).UseQuerySplittingBehavior(QuerySplittingBehavior.SplitQuery)));
        return s.AddScoped<IAppDbContext>(p => p.GetRequiredService<AppDbContext>())
            .AddSingleton(new StorageOptions { UploadsPath = uploadsPath })
            .AddSingleton<IImageStorage, ImageStorage>().AddSingleton<IPasswordService, PasswordService>().AddScoped<DbSeeder>();
    }
}
