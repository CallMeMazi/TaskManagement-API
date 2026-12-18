using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Dashboard.Query.GetDashboard;

public class GetDashboardHandler
    : IRequestHandler<GetDashboardQuery, DashboardDto>
{
    private readonly IDashboardReadService _readService;

    public GetDashboardHandler(IDashboardReadService readService)
        => _readService = readService;

    public Task<DashboardDto> Handle(GetDashboardQuery request, CancellationToken ct)
        => _readService.GetDashboardAsync(request.UserId, request.OrgId, ct);
}
