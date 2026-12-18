using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Features.Organization.Command.AddUserToOrg;
using TaskManagement.Application.Features.Organization.Command.ChangeOrgActivity;
using TaskManagement.Application.Features.Organization.Command.ChangeUserRoleToAdmin;
using TaskManagement.Application.Features.Organization.Command.ChangeUserRoleToMember;
using TaskManagement.Application.Features.Organization.Command.CreateOrg;
using TaskManagement.Application.Features.Organization.Command.DeleteOrg;
using TaskManagement.Application.Features.Organization.Command.LeaveUserFromOrg;
using TaskManagement.Application.Features.Organization.Command.RemoveUserFromOrg;
using TaskManagement.Application.Features.Organization.Command.UpdateOrg;
using TaskManagement.Application.Features.Organization.Query.GetMyOrganizations;
using TaskManagement.Application.Features.Organization.Query.GetOrgByCode;
using TaskManagement.Application.Features.Organization.Query.GetOrgById;
using TaskManagement.Application.Features.Organization.Query.GetOrgMembers;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.Organization;

namespace TaskManagenemt.API.Controllers;

public class OrganizationController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet("mine")]
    [ProducesResponseType<List<OrgListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<List<OrgListItemDto>>> GetMine([FromQuery] string? search, CancellationToken ct)
        => Ok(await _sender.Send(new GetMyOrganizationsQuery(CurrentUserId, search), ct));

    [HttpGet("{orgId:long}")]
    [ProducesResponseType<OrgDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrgDetailsDto>> GetById([FromRoute] long orgId, CancellationToken ct)
        => Ok(await _sender.Send(new GetOrgByIdQuery(orgId, CurrentUserId), ct));

    [HttpGet("code/{orgCode}")]
    [ProducesResponseType<OrgDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<OrgDetailsDto>> GetByCode([FromRoute] string orgCode, CancellationToken ct)
        => Ok(await _sender.Send(new GetOrgByCodeQuery(orgCode, CurrentUserId), ct));

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateOrgRequest request, CancellationToken ct)
    {
        await _sender.Send(new CreateOrgCommand(
            request.OrgName,
            request.SecondOrgName,
            request.OrgDescription,
            CurrentUserId,
            request.MaxUser),
            ct
        );

        return NoContent();
    }

    [HttpPut("{orgId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update([FromRoute] long orgId, [FromBody] UpdateOrgRequest request, CancellationToken ct)
    {
        await _sender.Send(new UpdateOrgCommand(
            CurrentUserId,
            orgId,
            request.OrgName,
            request.SecondOrgName,
            request.OrgDescription),
            ct
        );

        return NoContent();
    }

    [HttpDelete("{orgId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete([FromRoute] long orgId, [FromBody] DeleteOrgRequest request, CancellationToken ct)
    {
        await _sender.Send(new DeleteOrgCommand(
            orgId,
            CurrentUserId,
            request.OwnerPassword),
            ct
        );

        return NoContent();
    }

    [HttpGet("{orgId:long}/members")]
    [ProducesResponseType<List<OrgMemberListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<OrgMemberListItemDto>>> GetMembers(
        [FromRoute] long orgId,
        [FromQuery] string? search,
        CancellationToken ct)
        => Ok(await _sender.Send(new GetOrgMembersQuery(orgId, CurrentUserId, search), ct));

    [HttpPost("{orgId:long}/activity")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeActivity([FromRoute] long orgId, [FromBody] ChangeOrgActivityRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeOrgActivityCommand(
            orgId,
            CurrentUserId,
            request.OwnerPassword,
            request.IsActive),
            ct
        );

        return NoContent();
    }

    [HttpPost("{orgId:long}/members")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> AddMember([FromRoute] long orgId, [FromBody] AddUserToOrgRequest request, CancellationToken ct)
    {
        await _sender.Send(new AddUserToOrgCommand(request.UserId, orgId, CurrentUserId), ct);

        return NoContent();
    }

    [HttpDelete("{orgId:long}/members/me")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Leave([FromRoute] long orgId, CancellationToken ct)
    {
        await _sender.Send(new LeaveUserFromOrgCommand(CurrentUserId, orgId), ct);

        return NoContent();
    }

    [HttpDelete("{orgId:long}/members/{userId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RemoveMember([FromRoute] long orgId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new RemoveUserFromOrgCommand(CurrentUserId, userId, orgId), ct);

        return NoContent();
    }

    [HttpPut("{orgId:long}/members/{userId:long}/role/admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> PromoteMember([FromRoute] long orgId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new ChangeUserRoleToAdminCommand(CurrentUserId, orgId, userId), ct);

        return NoContent();
    }

    [HttpPut("{orgId:long}/members/{userId:long}/role/member")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DemoteMember([FromRoute] long orgId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new ChangeUserRoleToMemberCommand(CurrentUserId, orgId, userId), ct);

        return NoContent();
    }
}
