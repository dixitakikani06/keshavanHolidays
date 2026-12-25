using Keshvam.Application.Content;
using Keshvam.Application.Dashboard;
using Keshvam.Application.Enquiries;
using Keshvam.Application.Media;
using Keshvam.Application.PublicSite;
using Keshvam.Application.Reviews;
using Keshvam.Application.Services;
using Keshvam.Application.Team;
using Keshvam.Application.Trips;
using Keshvam.Application.Users;
using Microsoft.Extensions.DependencyInjection;

namespace Keshvam.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection s) => s
        .AddScoped<TripService>().AddScoped<ReviewService>().AddScoped<ServiceItemService>().AddScoped<TeamService>()
        .AddScoped<ContentService>().AddScoped<MediaService>().AddScoped<EnquiryService>().AddScoped<DashboardService>()
        .AddScoped<PublicSiteService>().AddScoped<UserService>();
}
