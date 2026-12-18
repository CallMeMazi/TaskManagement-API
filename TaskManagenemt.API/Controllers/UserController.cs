using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.User;
using TaskManagement.Application.Features.User.Command.ChangePasswordUser;
using TaskManagement.Application.Features.User.Command.DeleteUser;
using TaskManagement.Application.Features.User.Command.UpdateUser;
using TaskManagement.Application.Features.User.Query.GetUserById;
using TaskManagement.Application.Features.User.Query.GetUserByMobileNumber;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.User;

namespace TaskManagenemt.API.Controllers;

public class UserController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet("me", Name = nameof(UserController.GetMe))]
    [ProducesResponseType<UserDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserDetailsDto>> GetMe(CancellationToken ct)
        => Ok(await _sender.Send(new GetUserByIdQuery(CurrentUserId), ct));

    [HttpGet("lookup")]
    [ProducesResponseType<UserDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserDetailsDto>> LookupByMobileNumber([FromQuery] string mobileNumber, CancellationToken ct)
        => Ok(await _sender.Send(new GetUserByMobileNumberQuery(mobileNumber), ct));

    [HttpPut("me")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateMeRequest request, CancellationToken ct)
    {
        await _sender.Send(new UpdateUserCommand(
            CurrentUserId,
            request.Email,
            request.FirstName,
            request.LastName),
            ct
        );

        return NoContent();
    }

    [HttpPost("me/password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangePasswordUserCommand(
            CurrentUserId,
            request.OldPassword,
            request.NewPassword,
            request.ConfirmPassword,
            ClientDeviceId),
            ct
        );

        return NoContent();
    }

    [HttpDelete("me")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DeleteMe([FromBody] DeleteMeRequest request, CancellationToken ct)
    {
        await _sender.Send(new DeleteUserCommand(CurrentUserId, request.Password), ct);

        return NoContent();
    }
}
