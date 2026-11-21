using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.UserToken;
using TaskManagement.Application.Features.User.Command.CreateUser;
using TaskManagement.Application.Features.UserToken.Command.LoginUser;
using TaskManagement.Application.Features.UserToken.Command.LogoutUser;
using TaskManagement.Application.Features.UserToken.Command.RefreshUserToken;
using TaskManagement.Application.Features.UserToken.Command.RevokeAllTokensExceptCurrentByUserId;
using TaskManagement.Application.Features.UserToken.Command.RevokeTokenByDeviceId;
using TaskManagement.Application.Features.UserToken.Query.GetUserActiveTokens;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.Auth;

namespace TaskManagenemt.API.Controllers;

public sealed class AuthController(ISender sender)
    : BaseApiController(sender)
{
    [HttpPost("signup")]
    [AllowAnonymous]
    [ProducesResponseType<UserTokenDto>(StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserTokenDto>> SignUp([FromBody] SignUpRequest request, CancellationToken ct)
    {
        var tokens = await _sender.Send(new CreateUserCommand(
            request.MobileNumber,
            request.Email,
            request.Password,
            request.ConfirmPassword,
            request.FirstName,
            request.LastName,
            ClientDeviceId,
            ClientIp,
            ClientUserAgent),
            ct
        );

        return CreatedAtRoute(nameof(UserController.GetMe), tokens);
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType<UserTokenDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserTokenDto>> Login([FromBody] LoginRequest request, CancellationToken ct)
        => Ok(await _sender.Send(new LoginUserCommand(
            request.MobileNumber,
            request.Password,
            ClientDeviceId,
            ClientIp,
            ClientUserAgent),
            ct));

    [HttpPost("refresh")]
    [AllowAnonymous]
    [ProducesResponseType<UserTokenDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserTokenDto>> RefreshToken([FromBody] RefreshTokenRequest request, CancellationToken ct)
        => Ok(await _sender.Send(new RefreshUserTokenCommand(request.RefreshToken, ClientDeviceId), ct));

    [HttpPost("logout")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Logout(CancellationToken ct)
    {
        await _sender.Send(new LogoutUserCommand(CurrentUserId, GetClientAccessToken(), ClientDeviceId), ct);

        return NoContent();
    }

    [HttpGet("sessions")]
    [ProducesResponseType<List<UserTokenDetailsDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<UserTokenDetailsDto>>> GetSessions(CancellationToken ct)
        => Ok(await _sender.Send(new GetUserActiveTokensQuery(CurrentUserId), ct));

    [HttpPost("sessions/revoke-others")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> RevokeOtherSessions(CancellationToken ct)
    {
        await _sender.Send(new RevokeAllTokensExceptCurrentByUserIdCommand(CurrentUserId, ClientDeviceId), ct);

        return NoContent();
    }

    [HttpDelete("sessions/{deviceId}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RevokeSession([FromRoute] string deviceId, CancellationToken ct)
    {
        await _sender.Send(new RevokeTokenByDeviceIdCommand(CurrentUserId, deviceId), ct);

        return NoContent();
    }
}
