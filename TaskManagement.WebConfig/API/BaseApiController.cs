using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Common.Helpers;

namespace TaskManagement.WebConfig.API;

[Authorize]
[ApiController]
[Route("API/[controller]")]
[Produces("application/json")]
public abstract class BaseApiController(ISender sender) : ControllerBase
{
    protected readonly ISender _sender = sender;

    protected long CurrentUserId
    {
        get
        {
            var value = User.FindFirstValue(JwtRegisteredClaimNames.Sub);
            if (long.TryParse(value, out var userId) && userId > 0)
                return userId;

            throw new UnAuthorizedException("توکن نامعتبر است!");
        }
    }
    protected string ClientDeviceId => Request.Headers["deviceId"].ToString().Trim();
    protected string ClientIp
    {
        get
        {
            var forwarded = Request.Headers["X-Forwarded-For"].FirstOrDefault();
            if (!forwarded.IsNullParameter())
            {
                var first = forwarded!.Split(',', 2)[0].Trim();
                if (IPAddress.TryParse(first, out var forwardedIp))
                    return NormalizeIp(forwardedIp);
            }

            return HttpContext.Connection.RemoteIpAddress is { } remoteIp
                ? NormalizeIp(remoteIp)
                : "0.0.0.0";
        }
    }
    protected string ClientUserAgent
    {
        get
        {
            var userAgent = Request.Headers.UserAgent.ToString().Trim();
            if (userAgent.IsNullParameter())
                return "Unknown";

            return userAgent.Length <= 150 ? userAgent : userAgent[..150];
        }
    }

    protected string GetClientAccessToken()
    {
        var authorizationHeader = Request.Headers.Authorization.ToString();
        if (!authorizationHeader.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
            throw new UnAuthorizedException("توکن نامعتبر است!");

        return authorizationHeader["Bearer ".Length..].Trim();
    }

    private static string NormalizeIp(IPAddress ip)
    {
        if (ip.IsIPv4MappedToIPv6)
            ip = ip.MapToIPv4();

        if (IPAddress.IsLoopback(ip))
            return "127.0.0.1";

        var value = ip.ToString();
        return value.Length is >= 7 and <= 50 ? value : "0.0.0.0";
    }
}
