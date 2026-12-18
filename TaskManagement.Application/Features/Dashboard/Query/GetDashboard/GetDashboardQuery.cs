using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

namespace TaskManagement.Application.Features.Dashboard.Query.GetDashboard;

public record GetDashboardQuery(long UserId, long? OrgId)
    : IRequest<DashboardDto>;
