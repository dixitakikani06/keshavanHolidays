using Keshvam.Api.Setup;
using Keshvam.Application.Users;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace Keshvam.Api.Controllers;

[ApiController, Route("api/admin/auth"), AdminHeader]
public class AuthController(UserService users, PrivateFiles files) : ControllerBase
{
    public record Me(int Id, string Username, string DisplayName, bool MustChangePassword);

    [HttpPost("login"), EnableRateLimiting("login")]
    public async Task<ActionResult<Me>> Login(LoginInput input, CancellationToken ct)
    {
        var u = await users.LoginAsync(input, ct);
        if (u is null) return Problem(statusCode: 401, title: "That username and password do not match. After 5 wrong tries, login pauses for 15 minutes.");
        await HttpContext.SignInAsync(u);
        return new Me(u.Id, u.Username, u.DisplayName, u.MustChangePassword);
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout() { await HttpContext.SignOutAsync(); return NoContent(); }

    [HttpGet("me"), Authorize]
    public Me WhoAmI() => new(User.UserId(), User.Identity!.Name!, User.FindFirst("display")!.Value, User.MustChange());

    [HttpPost("change-password"), Authorize, EnableRateLimiting("login")]
    public async Task<ActionResult<Me>> ChangePassword(ChangePasswordInput input, CancellationToken ct)
    {
        var u = await users.ChangeOwnPasswordAsync(User.UserId(), input, ct);
        await HttpContext.SignInAsync(u);
        files.Forget(); // the temporary password file is no longer needed
        return new Me(u.Id, u.Username, u.DisplayName, false);
    }
}
