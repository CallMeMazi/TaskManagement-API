using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Features.Task.Command.AssignUserToTask;
using TaskManagement.Application.Features.Task.Command.ChangeTaskActivity;
using TaskManagement.Application.Features.Task.Command.ChangeTaskPriority;
using TaskManagement.Application.Features.Task.Command.ChangeTaskProgress;
using TaskManagement.Application.Features.Task.Command.ChangeTaskStatus;
using TaskManagement.Application.Features.Task.Command.ChangeTaskType;
using TaskManagement.Application.Features.Task.Command.CreateTask;
using TaskManagement.Application.Features.Task.Command.DeleteTask;
using TaskManagement.Application.Features.Task.Command.EndTask;
using TaskManagement.Application.Features.Task.Command.RemoveUserFromTask;
using TaskManagement.Application.Features.Task.Command.StartTask;
using TaskManagement.Application.Features.Task.Command.UpdateTask;
using TaskManagement.Application.Features.Task.Query.GetTaskAssignments;
using TaskManagement.Application.Features.Task.Query.GetTaskById;
using TaskManagement.Application.Features.Task.Query.GetMyTasks;
using TaskManagement.Application.Features.Task.Query.GetTasks;
using TaskManagement.Domain.Enums.Priority;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.WebConfig.API;
using TaskManagenemt.API.RequestModels.Task;

namespace TaskManagenemt.API.Controllers;

public class TaskController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet]
    [ProducesResponseType<PagedResultDto<TaskListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    public async Task<ActionResult<PagedResultDto<TaskListItemDto>>> GetTasks(
        [FromQuery] long? projectId,
        [FromQuery] long? orgId,
        [FromQuery] TaskStatusType? status,
        [FromQuery] TaskPriority? priority,
        [FromQuery] long? assigneeId,
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] bool descending = false,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
        => Ok(await _sender.Send(new GetTasksQuery(
            CurrentUserId,
            projectId,
            orgId,
            status,
            priority,
            assigneeId,
            search, sortBy,
            descending,
            page,
            pageSize),
            ct));

    [HttpGet("me")]
    [ProducesResponseType<PagedResultDto<TaskListItemDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<ActionResult<PagedResultDto<TaskListItemDto>>> GetMyTasks(
        [FromQuery] TaskStatusType? status,
        [FromQuery] TaskPriority? priority,
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        CancellationToken ct = default)
        => Ok(await _sender.Send(new GetMyTasksQuery(CurrentUserId, status, priority, search, page, pageSize), ct));

    [HttpGet("{taskId:long}")]
    [ProducesResponseType<TaskDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskDetailsDto>> GetById([FromRoute] long taskId, CancellationToken ct)
        => Ok(await _sender.Send(new GetTaskByIdQuery(taskId, CurrentUserId), ct));

    [HttpPost]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Create([FromBody] CreateTaskRequest request, CancellationToken ct)
    {
        await _sender.Send(new CreateTaskCommand(
            request.ProjId,
            CurrentUserId,
            request.TaskName,
            request.TaskDescription,
            request.TaskType,
            request.TaskDeadLine,
            request.UserIds ?? [],
            request.Priority),
            ct
        );

        return NoContent();
    }

    [HttpPut("{taskId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Update([FromRoute] long taskId, [FromBody] UpdateTaskRequest request, CancellationToken ct)
    {
        await _sender.Send(new UpdateTaskCommand(
            CurrentUserId,
            taskId,
            request.TaskName,
            request.TaskDescription,
            request.TaskDeadLine),
            ct
        );

        return NoContent();
    }

    [HttpDelete("{taskId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Delete([FromRoute] long taskId, CancellationToken ct)
    {
        await _sender.Send(new DeleteTaskCommand(CurrentUserId, taskId), ct);

        return NoContent();
    }

    [HttpPost("{taskId:long}/start")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Start([FromRoute] long taskId, CancellationToken ct)
    {
        await _sender.Send(new StartTaskCommand(CurrentUserId, taskId), ct);

        return NoContent();
    }

    [HttpPost("{taskId:long}/end")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> End([FromRoute] long taskId, [FromBody] EndTaskRequest request, CancellationToken ct)
    {
        await _sender.Send(new EndTaskCommand(CurrentUserId, taskId, request.TaskInfoDescription), ct);

        return NoContent();
    }

    [HttpPut("{taskId:long}/status")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeStatus([FromRoute] long taskId, [FromBody] ChangeTaskStatusRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeTaskStatusCommand(CurrentUserId, taskId, request.TaskStatus), ct);

        return NoContent();
    }

    [HttpPost("{taskId:long}/activity")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeActivity([FromRoute] long taskId, [FromBody] ChangeTaskActivityRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeTaskActivityCommand(CurrentUserId, taskId, request.IsActive), ct);

        return NoContent();
    }

    [HttpPut("{taskId:long}/progress")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ChangeProgress([FromRoute] long taskId, [FromBody] ChangeTaskProgressRequest request, CancellationToken ct)
    {
        await _sender.Send(new ChangeTaskProgressCommand(CurrentUserId, taskId, request.TaskProgress), ct);

        return NoContent();
    }

    [HttpPut("{taskId:long}/priority")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ChangePriority(
        [FromRoute] long taskId,
        [FromBody] ChangeTaskPriorityRequest request,
        CancellationToken ct)
    {
        await _sender.Send(new ChangeTaskPriorityCommand(CurrentUserId, taskId, request.Priority), ct);

        return NoContent();
    }

    [HttpGet("{taskId:long}/assignments")]
    [ProducesResponseType<List<TaskAssignmentDetailsDto>>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<List<TaskAssignmentDetailsDto>>> GetAssignments([FromRoute] long taskId, CancellationToken ct)
        => Ok(await _sender.Send(new GetTaskAssignmentsQuery(taskId, CurrentUserId), ct));

    [HttpPost("{taskId:long}/type/toggle")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> ToggleType([FromRoute] long taskId, CancellationToken ct)
    {
        await _sender.Send(new ChangeTaskTypeCommand(CurrentUserId, taskId), ct);

        return NoContent();
    }

    [HttpPost("{taskId:long}/assignments")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> AssignUser([FromRoute] long taskId, [FromBody] AssignUserToTaskRequest request, CancellationToken ct)
    {
        await _sender.Send(new AssignUserToTaskCommand(
            CurrentUserId,
            request.UserId,
            taskId,
            request.ProjectId),
            ct);

        return NoContent();
    }

    [HttpDelete("{taskId:long}/assignments/{userId:long}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status409Conflict)]
    public async Task<IActionResult> RemoveUser(
        [FromRoute] long taskId,
        [FromRoute] long userId,
        [FromQuery] long projectId,
        CancellationToken ct)
    {
        await _sender.Send(new RemoveUserFromTaskCommand(
            CurrentUserId,
            userId,
            taskId,
            projectId),
            ct);

        return NoContent();
    }
}
