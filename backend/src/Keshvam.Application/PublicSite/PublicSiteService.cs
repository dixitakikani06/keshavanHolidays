using Keshvam.Application.Content;
using Keshvam.Application.Reviews;
using Keshvam.Application.Services;
using Keshvam.Application.Team;
using Keshvam.Application.Trips;

namespace Keshvam.Application.PublicSite;

public record SiteDto(Dictionary<string, string> Content, List<TripCardDto> Trips, List<ServiceDto> Services, List<ReviewDto> Reviews, List<TeamMemberDto> Team);

/// <summary>Everything visitors may see. Hidden items never leave the server.</summary>
public class PublicSiteService(IAppDbContext db, ContentService content)
{
    public async Task<SiteDto> GetAsync(CancellationToken ct) => new(
        await content.ValuesAsync(ct),
        await db.Trips.AsNoTracking().Where(t => t.IsPublished).OrderBy(t => t.SortOrder).ThenBy(t => t.Id)
            .Select(t => new TripCardDto(t.Id, t.Slug, t.Title, t.Type, t.Summary, t.Photo, t.PhotoFocus, t.Nights, t.Price, t.IsFeatured)).ToListAsync(ct),
        (await Visible(db.Services).ToListAsync(ct)).ConvertAll(ServiceItemService.Map),
        (await Visible(db.Reviews).ToListAsync(ct)).ConvertAll(ReviewService.Map),
        (await Visible(db.Team).ToListAsync(ct)).ConvertAll(TeamService.Map));

    public async Task<TripDto> TripAsync(string slug, CancellationToken ct) => TripService.Map(
        await db.Trips.AsNoTracking().Include(t => t.Days).Include(t => t.Inclusions).Include(t => t.Photos)
            .FirstOrDefaultAsync(t => t.Slug == slug && t.IsPublished, ct) ?? throw new NotFoundException("This trip"));

    private static IQueryable<T> Visible<T>(IQueryable<T> q) where T : PublishableEntity =>
        q.AsNoTracking().Where(x => x.IsPublished).OrderBy(x => x.SortOrder).ThenBy(x => x.Id);
}
