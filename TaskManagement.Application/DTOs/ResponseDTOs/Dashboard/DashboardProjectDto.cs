using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

public record DashboardProjectDto(
    long Id,
    string ProjName,
    byte ProjProgress,
    ProjectStatusType Status,
    int TaskCount,
    int FinishedTaskCount
);