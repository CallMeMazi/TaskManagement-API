using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.RequestDTOs.Project;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class ProjectReadService(ApplicationDbContext db, ICommonService _commonService)
    : ReadServiceBase(db), IProjectReadService
{
    public async Task<List<ProjectListItemDto>> GetProjectsAsync(GetProjectsByOrgDto query, CancellationToken ct)
    {
        await EnsureOrgAccessAsync(query.UserId, query.OrgId, ct);

        var term = query.Search?.Trim();

        var projectQuery = Db.Set<Project>()
            .AsNoTracking()
            .Where(p => p.OrgId == query.OrgId);

        if (!string.IsNullOrWhiteSpace(term))
            projectQuery = projectQuery.Where(p => p.ProjName.Contains(term) || p.ProjDescription.Contains(term));

        if (query.Status is not null)
            projectQuery = projectQuery.Where(p => p.ProjStatus == query.Status);

        var projects = await projectQuery
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync(ct);

        if (projects.Count == 0)
            return [];

        var projectIds = projects.Select(p => p.Id).ToList();

        var memberCounts = await Db.Set<ProjectMemberShip>()
            .AsNoTracking()
            .Where(m => projectIds.Contains(m.ProjId))
            .GroupBy(m => m.ProjId)
            .Select(g => new { ProjectId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.ProjectId, x => x.Count, ct);

        var taskStats = await Db.Set<Domain.Entities.BaseEntities.Task>()
            .AsNoTracking()
            .Where(t => projectIds.Contains(t.ProjId))
            .GroupBy(t => t.ProjId)
            .Select(g => new
            {
                ProjectId = g.Key,
                Total = g.Count(),
                Open = g.Count(t => t.TaskStatus == TaskStatusType.InProgress),
                Finished = g.Count(t => t.TaskStatus == TaskStatusType.Finished)
            })
            .ToDictionaryAsync(x => x.ProjectId, x => x, ct);

        var myRoles = await Db.Set<ProjectMemberShip>()
            .AsNoTracking()
            .Where(m => projectIds.Contains(m.ProjId) && m.UserId == query.UserId)
            .ToDictionaryAsync(m => m.ProjId, m => m.Role, ct);

        var orgName = projects[0].OrgId == query.OrgId
            ? await Db.Set<Organization>().AsNoTracking()
                .Where(o => o.Id == query.OrgId)
                .Select(o => o.OrgName)
                .FirstOrDefaultAsync(ct) ?? string.Empty
            : string.Empty;

        return projects.Select(project =>
        {
            var stats = taskStats.GetValueOrDefault(project.Id);

            return new ProjectListItemDto(
                project.Id,
                project.OrgId,
                orgName,
                project.ProjName,
                project.ProjDescription,
                project.ProjProgress,
                project.ProjStatus,
                project.IsActive,
                project.ProjStartAt,
                project.ProjEndAt,
                project.ProjMaxUsers,
                project.ProjMaxTasks,
                memberCounts.GetValueOrDefault(project.Id),
                stats?.Total ?? 0,
                stats?.Open ?? 0,
                stats?.Finished ?? 0,
                myRoles.TryGetValue(project.Id, out var role) ? role : null,
                project.CreatorId == query.UserId,
                project.CreatedAt);
        }).ToList();
    }
    public async Task<List<ProjectMemberListItemDto>> GetProjectMembersAsync(long projectId, long userId, CancellationToken ct)
    {
        var context = await GetProjectContextAsync(projectId, userId, ct);

        var rows = await Db.Set<ProjectMemberShip>()
            .AsNoTracking()
            .Where(pm => pm.ProjId == projectId)
            .Select(pm => new
            {
                pm.User.Id,
                pm.User.FirstName,
                pm.User.LastName,
                pm.User.MobileNumber,
                pm.User.Email,
                pm.Role,
                pm.CreatedAt,
                IsCreator = pm.User.Id == context.CreatorId
            }).ToListAsync(ct);

        return rows.OrderByDescending(x => x.IsCreator)
            .ThenBy(x => x.Role)
            .ThenBy(x => x.FirstName)
            .Select(x => new ProjectMemberListItemDto(
                x.Id,
                x.FirstName,
                x.LastName,
                x.MobileNumber,
                x.Email,
                x.Role,
                x.CreatedAt)
            ).ToList();
    }
    public async Task<ProjectDetailsDto> GetProjectByIdAsync(long projectId, long userId, CancellationToken ct)
    {
        var projectDto = await Db.Set<Project>()
            .AsNoTracking()
            .Where(p => p.Id == projectId)
            .ProjectTo<ProjectDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (projectDto is null)
            throw new NotFoundException("پروژه ای با این شناسه یافت نشد!");

        return projectDto;
    }
}
