using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Application.Features.Project.Command.AddUserToProject;
using TaskManagement.Application.Features.Project.Command.ChangeProjectActivity;
using TaskManagement.Application.Features.Project.Command.ChangeProjectProgress;
using TaskManagement.Application.Features.Project.Command.ChangeProjectStatus;
using TaskManagement.Application.Features.Project.Command.ChangeUserRoleToAdmin;
using TaskManagement.Application.Features.Project.Command.ChangeUserRoleToMember;
using TaskManagement.Application.Features.Project.Command.CreateProject;
using TaskManagement.Application.Features.Project.Command.DeleteProject;
using TaskManagement.Application.Features.Project.Command.RemoveUserFromProject;
using TaskManagement.Application.Features.Project.Command.UpdateProject;
using TaskManagement.Application.Features.Project.Query.GetProjectById;
using TaskManagement.Application.Features.Project.Query.GetProjectMembers;
using TaskManagement.Application.Features.Project.Query.GetProjectsByOrg;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.Project;

namespace TaskManagenemt.API.Controllers;

public class ProjectController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet("organization/{orgId:long}")]
    [ProducesResponseType<List<ProjectListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<ProjectListItemDto>>> GetByOrganization(
        [FromRoute] long orgId,
        [FromQuery] string? search,
        [FromQuery] ProjectStatusType? status,
        CancellationToken ct)
        => Ok(await _sender.Send(new GetProjectsByOrgQuery(orgId, CurrentUserId, search, status), ct));

    [HttpGet("{projectId:long}")]
    [ProducesResponseType<ProjectDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProjectDetailsDto>> GetById([FromRoute] long projectId, CancellationToken ct)
        => Ok(await _sender.Send(new GetProjectByIdQuery(projectId, CurrentUserId), ct));

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateProjectRequest request, CancellationToken ct)
    {
        await _sender.Send(new CreateProjectCommand(
            request.ProjName,
            request.ProjDescription,
            request.OrgId,
            CurrentUserId,
            request.MaxUser,
            request.MaxTask,
            request.UserIds),
            ct
        );

        return NoContent();
    }

    [HttpPut("{projectId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update([FromRoute] long projectId, [FromBody] UpdateProjectRequest request, CancellationToken ct)
    {
        await _sender.Send(new UpdateProjectCommand(
            projectId,
            CurrentUserId,
            request.ProjName,
            request.ProjDescription),
            ct
        );

        return NoContent();
    }

    [HttpDelete("{projectId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete([FromRoute] long projectId, [FromBody] DeleteProjectRequest request, CancellationToken ct)
    {
        await _sender.Send(new DeleteProjectCommand(
            CurrentUserId,
            request.UserPassword,
            projectId),
            ct
        );

        return NoContent();
    }

    [HttpGet("{projectId:long}/members")]
    [ProducesResponseType<List<ProjectMemberListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<ProjectMemberListItemDto>>> GetMembers([FromRoute] long projectId, CancellationToken ct)
        => Ok(await _sender.Send(new GetProjectMembersQuery(projectId, CurrentUserId), ct));

    [HttpPost("{projectId:long}/activity")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeActivity([FromRoute] long projectId, [FromBody] ChangeProjectActivityRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeProjectActivityCommand(
            CurrentUserId,
            projectId,
            request.UserPassword,
            request.IsActive),
            ct
        );

        return NoContent();
    }

    [HttpPut("{projectId:long}/progress")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeProgress([FromRoute] long projectId, [FromBody] ChangeProjectProgressRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeProjectProgressCommand(
            CurrentUserId,
            projectId,
            request.ProjectProgress),
            ct
        );

        return NoContent();
    }

    [HttpPut("{projectId:long}/status")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeStatus([FromRoute] long projectId, [FromBody] ChangeProjectStatusRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeProjectStatusCommand(
            CurrentUserId,
            request.UserPassword,
            projectId,
            request.ProjectStatus),
            ct
        );

        return NoContent();
    }

    [HttpPost("{projectId:long}/members")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> AddMember([FromRoute] long projectId, [FromBody] AddUserToProjectRequest request, CancellationToken ct)
    {
        await _sender.Send(new AddUserToProjectCommand(request.UserId, projectId, CurrentUserId), ct);

        return NoContent();
    }

    [HttpDelete("{projectId:long}/members/{userId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RemoveMember([FromRoute] long projectId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new RemoveUserFromProjectCommand(userId, projectId, CurrentUserId), ct);

        return NoContent();
    }

    [HttpPut("{projectId:long}/members/{userId:long}/role/admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> PromoteMember([FromRoute] long projectId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new ChangeUserRoleToAdminCommand(CurrentUserId, projectId, userId), ct);

        return NoContent();
    }

    [HttpPut("{projectId:long}/members/{userId:long}/role/member")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> DemoteMember([FromRoute] long projectId, [FromRoute] long userId, CancellationToken ct)
    {
        await _sender.Send(new ChangeUserRoleToMemberCommand(CurrentUserId, projectId, userId), ct);

        return NoContent();
    }
}
