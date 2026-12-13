using MediatR;
using Microsoft.AspNetCore.Mvc;
using TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;
using TaskManagement.Application.Features.Dashboard.Query.GetDashboard;
using TaskManagement.WebConfig.API;

namespace TaskManagenemt.API.Controllers;

public class DashboardController(ISender sender)
    : BaseApiController(sender)
{
    [HttpGet]
    [ProducesResponseType<DashboardDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status403Forbidden)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<ActionResult<DashboardDto>> Get([FromQuery] long? orgId, CancellationToken ct)
        => Ok(await _sender.Send(new GetDashboardQuery(CurrentUserId, orgId), ct));
}
