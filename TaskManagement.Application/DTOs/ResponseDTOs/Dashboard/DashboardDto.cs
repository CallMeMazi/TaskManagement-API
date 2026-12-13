namespace TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;

public record DashboardDto(
    int TotalTasks,
    int InProgressTasks,
    int FinishedTasks,
    int OverdueTasks,
    int CanceledTasks,
    int MyOpenTasks,
    int TotalProjects,
    int ActiveProjects,
    int FinishedProjects,
    int MemberCount,
    IReadOnlyList<DashboardDeadlineDto> UpcomingDeadlines,
    IReadOnlyList<DashboardTaskActivityDto> RecentTasks,
    IReadOnlyList<DashboardProjectDto> Projects,
    IReadOnlyList<DashboardWorkloadDto> Workload
);