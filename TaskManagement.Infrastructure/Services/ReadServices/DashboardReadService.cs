using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.ResponseDTOs.Dashboard;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class DashboardReadService(ApplicationDbContext db)
    : ReadServiceBase(db), IDashboardReadService
{
    public async Task<DashboardDto> GetDashboardAsync(long userId, long? orgId, CancellationToken ct)
    {
        List<long> orgIds;

        if (orgId is not null && orgId > 0)
        {
            await EnsureOrgAccessAsync(userId, orgId.Value, ct);
            orgIds = [orgId.Value];
        }
        else
            orgIds = await GetUserOrgIdsAsync(userId, ct);

        if (orgIds.Count == 0)
            return EmptyDashboard();

        var tasks = Db.Set<Domain.Entities.BaseEntities.Task>()
            .AsNoTracking()
            .Where(t => orgIds.Contains(t.Project.OrgId));
        var projects = Db.Set<Project>()
            .AsNoTracking()
            .Where(p => orgIds.Contains(p.OrgId));

        var statusCounts = await tasks
            .GroupBy(t => t.TaskStatus)
            .Select(g => new { Status = g.Key, Count = g.Count() })
            .ToListAsync(ct);
        var totalTasksCount = statusCounts.Sum(x => x.Count);
        var inProgressCount = statusCounts.FirstOrDefault(x => x.Status == TaskStatusType.InProgress)?.Count ?? 0;
        var finishedCount = statusCounts.FirstOrDefault(x => x.Status == TaskStatusType.Finished)?.Count ?? 0;
        var canceledCount = statusCounts.FirstOrDefault(x => x.Status == TaskStatusType.Cancel)?.Count ?? 0;
        var taskOverdueCount = await tasks.CountAsync(t => t.TaskStatus == TaskStatusType.InProgress && t.TaskDeadline < DateTime.Now, ct);
        var myOpenTasks = await tasks.CountAsync(t => t.TaskStatus == TaskStatusType.InProgress && t.Members.Any(m => m.UserId == userId), ct);

        var totalProjects = await projects.CountAsync(ct);
        var activeProjects = await projects.CountAsync(p => p.ProjStatus == ProjectStatusType.InProgress || p.ProjStatus == ProjectStatusType.Adjournment, ct);
        var finishedProjects = await projects.CountAsync(p => p.ProjStatus == ProjectStatusType.Finished, ct);

        var memberCount = await Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .Where(m => orgIds.Contains(m.OrgId))
            .Select(m => m.UserId)
            .Distinct()
            .CountAsync(ct);

        var upcomingDeadlines = await tasks
            .Where(t => t.TaskStatus == TaskStatusType.InProgress && t.TaskDeadline >= DateTime.Now)
            .OrderBy(t => t.TaskDeadline)
            .Take(6)
            .Select(t => new DashboardDeadlineDto(
                t.Id,
                t.ProjId,
                t.TaskName,
                t.Project.ProjName,
                t.TaskDeadline,
                t.Priority,
                t.TaskStatus,
                t.Members
                    .Select(m => new TaskAssigneeDto(m.UserId, m.User.FirstName, m.User.LastName))
                    .ToList())
            ).ToListAsync(ct);

        var recentTasks = await tasks
            .OrderByDescending(t => t.UpdatedAt ?? t.CreatedAt)
            .Take(6)
            .Select(t => new DashboardTaskActivityDto(
                t.Id,
                t.ProjId,
                t.TaskName,
                t.Project.ProjName,
                t.TaskStatus,
                t.Priority,
                t.TaskProgress,
                t.UpdatedAt ?? t.CreatedAt)
            ).ToListAsync(ct);

        var projectSummaries = await projects
            .OrderByDescending(p => p.CreatedAt)
            .Take(6)
            .Select(p => new DashboardProjectDto(
                p.Id,
                p.ProjName,
                p.ProjProgress,
                p.ProjStatus,
                p.Tasks.Count(),
                p.Tasks.Count(t => t.TaskStatus == TaskStatusType.Finished))
            ).ToListAsync(ct);

        var workload = new List<DashboardWorkloadDto>();

        if (orgId is not null && orgId > 0)
        {
            var members = await Db.Set<OrganizationMemberShip>()
                .AsNoTracking()
                .Where(om => om.OrgId == orgId)
                .Select(om => new
                {
                    om.User.Id,
                    om.User.FirstName,
                    om.User.LastName,
                    om.Role
                }).ToListAsync(ct);

            var openByUser = await Db.Set<TaskAssignment>()
                .AsNoTracking()
                .Where(a => a.Project.OrgId == orgId && a.Task.TaskStatus == TaskStatusType.InProgress)
                .GroupBy(a => a.UserId)
                .Select(g => new { UserId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.UserId, x => x.Count, ct);

            var finishedByUser = await Db.Set<TaskAssignment>()
                .AsNoTracking()
                .Where(a => a.Project.OrgId == orgId && a.Task.TaskStatus == TaskStatusType.Finished)
                .GroupBy(a => a.UserId)
                .Select(g => new { UserId = g.Key, Count = g.Count() })
                .ToDictionaryAsync(x => x.UserId, x => x.Count, ct);

            workload = members
                .Select(m => new DashboardWorkloadDto(
                    m.Id,
                    m.FirstName,
                    m.LastName,
                    m.Role,
                    openByUser.GetValueOrDefault(m.Id),
                    finishedByUser.GetValueOrDefault(m.Id)))
                .OrderByDescending(x => x.OpenTasks)
                .ThenBy(x => x.FirstName)
                .ToList();
        }

        return new DashboardDto(
            totalTasksCount,
            inProgressCount,
            finishedCount,
            taskOverdueCount,
            canceledCount,
            myOpenTasks,
            totalProjects,
            activeProjects,
            finishedProjects,
            memberCount,
            upcomingDeadlines,
            recentTasks,
            projectSummaries,
            workload
        );
    }

    private static DashboardDto EmptyDashboard() => new(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, [], [], [], []);
}
