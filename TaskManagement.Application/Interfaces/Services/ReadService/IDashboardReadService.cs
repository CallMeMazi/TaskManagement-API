using TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

namespace TaskManagement.Application.Interfaces.Services.ReadService;

public interface IDashboardReadService
{
    Task<DashboardDto> GetDashboardAsync(long userId, long? orgId, CancellationToken ct);
}
