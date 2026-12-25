using System.ComponentModel.DataAnnotations;
using Keshvam.Api.Setup;
using Keshvam.Application.Common;
using Keshvam.Application.Content;
using Keshvam.Application.Dashboard;
using Keshvam.Application.Enquiries;
using Keshvam.Application.Media;
using Keshvam.Application.Reviews;
using Keshvam.Application.Services;
using Keshvam.Application.Team;
using Keshvam.Application.Trips;
using Keshvam.Application.Users;
using Keshvam.Domain.Common;
using Keshvam.Domain.Entities;
using Keshvam.Domain.Enums;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Keshvam.Api.Controllers;

[ApiController, Authorize(AdminAuth.Policy), AdminHeader]
public abstract class AdminController : ControllerBase;

public abstract class CrudController<TEntity, TDto, TInput>(CrudService<TEntity, TDto, TInput> service) : AdminController
    where TEntity : PublishableEntity, new()
{
    [HttpGet] public Task<List<TDto>> List(CancellationToken ct) => service.ListAsync(ct);
    [HttpGet("{id:int}")] public Task<TDto> Get(int id, CancellationToken ct) => service.GetAsync(id, ct);
    [HttpPost] public Task<TDto> Create(TInput input, CancellationToken ct) => service.CreateAsync(input, ct);
    [HttpPut("{id:int}")] public Task<TDto> Update(int id, TInput input, CancellationToken ct) => service.UpdateAsync(id, input, ct);
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id, CancellationToken ct) { await service.DeleteAsync(id, ct); return NoContent(); }
    [HttpPut("order")] public async Task<IActionResult> Order([MaxLength(5000)] List<int> ids, CancellationToken ct) { await service.ReorderAsync(ids, ct); return NoContent(); }
}

[Route("api/admin/trips")] public class TripsController(TripService s) : CrudController<Trip, TripDto, TripInput>(s);
[Route("api/admin/reviews")] public class ReviewsController(ReviewService s) : CrudController<Review, ReviewDto, ReviewInput>(s);
[Route("api/admin/services")] public class ServicesController(ServiceItemService s) : CrudController<ServiceItem, ServiceDto, ServiceInput>(s);
[Route("api/admin/team")] public class TeamController(TeamService s) : CrudController<TeamMember, TeamMemberDto, TeamMemberInput>(s);

[Route("api/admin/dashboard")]
public class DashboardController(DashboardService s) : AdminController
{
    [HttpGet] public Task<DashboardDto> Get(CancellationToken ct) => s.GetAsync(ct);
}

[Route("api/admin/content")]
public class ContentController(ContentService s) : AdminController
{
    [HttpGet] public Task<List<ContentFieldDto>> Get(CancellationToken ct) => s.FieldsAsync(ct);
    [HttpPut] public async Task<IActionResult> Save(Dictionary<string, string> changes, CancellationToken ct) { await s.SaveAsync(changes, ct); return NoContent(); }
}

[Route("api/admin/media")]
public class MediaController(MediaService s) : AdminController
{
    [HttpGet] public Task<List<MediaDto>> List(CancellationToken ct) => s.ListAsync(ct);
    [HttpPost, RequestSizeLimit(12_500_000)]
    public async Task<ActionResult<MediaDto>> Upload(IFormFile file, CancellationToken ct)
    {
        if (file.Length is 0 or > 12_000_000) return Problem(statusCode: 409, title: "Choose a photo under 12 MB.");
        await using var stream = file.OpenReadStream();
        return await s.UploadAsync(stream, file.FileName, ct);
    }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id, CancellationToken ct) { await s.DeleteAsync(id, ct); return NoContent(); }
}

[Route("api/admin/enquiries")]
public class EnquiriesController(EnquiryService s) : AdminController
{
    [HttpGet] public Task<PagedResult<EnquiryDto>> List(EnquiryStatus? status, [StringLength(100)] string? search, CancellationToken ct, int page = 1) => s.ListAsync(status, search, page, ct);
    [HttpPut("{id:int}")] public Task<EnquiryDto> Update(int id, EnquiryUpdate input, CancellationToken ct) => s.UpdateAsync(id, input, ct);
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id, CancellationToken ct) { await s.DeleteAsync(id, ct); return NoContent(); }
}

[Route("api/admin/users")]
public class UsersController(UserService s) : AdminController
{
    [HttpGet] public Task<List<UserDto>> List(CancellationToken ct) => s.ListAsync(ct);
    [HttpPost] public Task<UserDto> Create(NewUserInput input, CancellationToken ct) => s.CreateAsync(input, ct);
    [HttpPut("{id:int}")] public Task<UserDto> Update(int id, UserUpdateInput input, CancellationToken ct) => s.UpdateAsync(id, input, User.UserId(), ct);
    [HttpPut("{id:int}/password")] public async Task<IActionResult> Reset(int id, ResetPasswordInput input, CancellationToken ct) { await s.ResetPasswordAsync(id, input, User.UserId(), ct); return NoContent(); }
    [HttpDelete("{id:int}")] public async Task<IActionResult> Delete(int id, CancellationToken ct) { await s.DeleteAsync(id, User.UserId(), ct); return NoContent(); }
}
