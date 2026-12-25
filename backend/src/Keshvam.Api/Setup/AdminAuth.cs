using System.Security.Claims;
using Keshvam.Application.Users;
using Keshvam.Domain.Entities;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace Keshvam.Api.Setup;

public static class AdminAuth
{
    public const string Policy = "Admin";
    private const string StampClaim = "stamp", MustChangeClaim = "must-change";

    public static void AddAdminAuth(this IServiceCollection s, bool isDevelopment)
    {
        s.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme).AddCookie(o =>
        {
            o.Cookie.Name = "kh_admin";
            o.Cookie.HttpOnly = true;
            o.Cookie.SameSite = SameSiteMode.Strict;
            o.Cookie.SecurePolicy = isDevelopment ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
            o.ExpireTimeSpan = TimeSpan.FromHours(8);
            o.SlidingExpiration = true;
            o.Events.OnRedirectToLogin = c => { c.Response.StatusCode = 401; return Task.CompletedTask; };
            o.Events.OnRedirectToAccessDenied = c => { c.Response.StatusCode = 403; return Task.CompletedTask; };
            o.Events.OnValidatePrincipal = async c =>
            {
                var users = c.HttpContext.RequestServices.GetRequiredService<UserService>();
                if (!await users.SessionValidAsync(c.Principal!.UserId(), c.Principal!.FindFirstValue(StampClaim) ?? "", c.HttpContext.RequestAborted))
                {
                    c.RejectPrincipal();
                    await c.HttpContext.SignOutAsync();
                }
            };
        });
        // Someone with a temporary password can only change it.
        s.AddAuthorizationBuilder().AddPolicy(Policy, p => p.RequireAuthenticatedUser().RequireAssertion(c => !c.User.HasClaim(MustChangeClaim, "1")));
    }

    public static Task SignInAsync(this HttpContext http, AdminUser u)
    {
        List<Claim> claims = [new(ClaimTypes.NameIdentifier, u.Id.ToString()), new(ClaimTypes.Name, u.Username), new("display", u.DisplayName), new(StampClaim, u.SecurityStamp)];
        if (u.MustChangePassword) claims.Add(new(MustChangeClaim, "1"));
        return http.SignInAsync(new ClaimsPrincipal(new ClaimsIdentity(claims, CookieAuthenticationDefaults.AuthenticationScheme)));
    }

    public static int UserId(this ClaimsPrincipal p) => int.TryParse(p.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;
    public static bool MustChange(this ClaimsPrincipal p) => p.HasClaim(MustChangeClaim, "1");
}

/// <summary>Other websites cannot send this header, so they cannot act with a signed-in admin's cookie.</summary>
[AttributeUsage(AttributeTargets.Class)]
public class AdminHeaderAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext c)
    {
        var r = c.HttpContext.Request;
        if (!HttpMethods.IsGet(r.Method) && r.Headers["X-Keshvam-Admin"] != "1") c.Result = new StatusCodeResult(400);
    }
}
