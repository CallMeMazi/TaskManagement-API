using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Features.Invitation.Command.AcceptInvitation;
using TaskManagement.Application.Features.Invitation.Command.GenerateInviteLinkByUserId;
using TaskManagement.Application.Features.Invitation.Command.RevokeInvitation;
using TaskManagement.Application.Features.Invitation.Query.GetAllOrgInvitationByOrgId;
using TaskManagement.Application.Features.Invitation.Query.GetAllPendingOrgInvitationByOrgId;
using TaskManagement.Application.Features.Invitation.Query.GetMyInvitations;
using TaskManagement.Application.Features.Invitation.Query.GetOrgInvitationById;
using TaskManagement.Application.Features.Invitation.Query.GetOrgInvitations;
using TaskManagement.Application.Features.Invitation.Query.GetPendingOrgInvitationById;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.Invitation;

namespace TaskManagenemt.API.Controllers;

public class InvitationController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet("me")]
    [ProducesResponseType<List<MyInvitationListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<MyInvitationListItemDto>>> GetMine(CancellationToken ct)
        => Ok(await _sender.Send(new GetMyInvitationsQuery(CurrentUserId), ct));

    [HttpGet("organization/{orgId:long}/manage")]
    [ProducesResponseType<List<OrgInvitationListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<OrgInvitationListItemDto>>> GetManagementList([FromRoute] long orgId, CancellationToken ct)
        => Ok(await _sender.Send(new GetOrgInvitationsQuery(orgId, CurrentUserId), ct));

    [HttpPost("organization/{orgId:long}")]
    [ProducesResponseType<string>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<ActionResult<string>> Create([FromRoute] long orgId, [FromBody] CreateInvitationRequest request, CancellationToken ct)
        => Ok(await _sender.Send(new GenerateInviteLinkByUserIdCommand(
            orgId,
            CurrentUserId,
            request.UserMobileNumber),
            ct));

    [HttpPost("accept")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Accept([FromBody] AcceptInvitationRequest request, CancellationToken ct)
    {
        await _sender.Send(new AcceptInvitationCommand(CurrentUserId, request.Token), ct);

        return NoContent();
    }

    [HttpDelete("{invitationId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Revoke([FromRoute] long invitationId, CancellationToken ct)
    {
        await _sender.Send(new RevokeInvitationCommand(CurrentUserId, invitationId), ct);

        return NoContent();
    }

    [HttpGet("{invitationId:long}")]
    [ProducesResponseType<OrgInvitationDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrgInvitationDetailsDto>> GetById([FromRoute] long invitationId, CancellationToken ct)
        => Ok(await _sender.Send(new GetOrgInvitationByIdQuery(invitationId), ct));

    [HttpGet("pending/{invitationId:long}")]
    [ProducesResponseType<OrgInvitationDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrgInvitationDetailsDto>> GetPendingById([FromRoute] long invitationId, CancellationToken ct)
        => Ok(await _sender.Send(new GetPendingOrgInvitationByIdQuery(invitationId), ct));

    [HttpGet("organization/{orgId:long}")]
    [ProducesResponseType<List<OrgInvitationDetailsDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<OrgInvitationDetailsDto>>> GetAllByOrganization([FromRoute] long orgId, CancellationToken ct)
        => Ok(await _sender.Send(new GetAllOrgInvitationByOrgIdQuery(orgId), ct));

    [HttpGet("organization/{orgId:long}/pending")]
    [ProducesResponseType<List<OrgInvitationDetailsDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<OrgInvitationDetailsDto>>> GetAllPendingByOrganization([FromRoute] long orgId, CancellationToken ct)
        => Ok(await _sender.Send(new GetAllPendingOrgInvitationByOrgIdQuery(orgId), ct));
}
