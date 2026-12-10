using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.TaskInfo;
using TaskManagement.Application.Features.TaskInfo.Query.GetTaskInfoById;
using TaskManagement.WebConfig.API;

namespace TaskManagenemt.API.Controllers;

public class TaskInfoController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet("{taskInfoId:long}")]
    [ProducesResponseType<TaskInfoDetailsDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskInfoDetailsDto>> GetById([FromRoute] long taskInfoId, CancellationToken ct)
        => Ok(await _sender.Send(new GetTaskInfoByIdQuery(taskInfoId, CurrentUserId), ct));
}
