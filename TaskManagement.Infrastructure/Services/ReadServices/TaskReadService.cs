using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.RequestDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.Common;
using TaskManagement.Application.DTOs.ResponseDTOs.Task;
using TaskManagement.Application.DTOs.ResponseDTOs.TaskInfo;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Infrastructure.Persistence.DbContexts;
using TaskEntity = TaskManagement.Domain.Entities.BaseEntities.Task;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class TaskReadService(ApplicationDbContext db, ICommonService _commonService)
    : ReadServiceBase(db), ITaskReadService
{
    public async Task<PagedResultDto<TaskListItemDto>> GetTasksAsync(GetTasksDto query, CancellationToken ct)
    {
        List<long> orgIds;

        if (query.ProjectId is not null && query.ProjectId > 0)
        {
            var context = await GetProjectContextAsync(query.ProjectId.Value, query.UserId, ct);
            orgIds = [context.OrgId];
        }
        else if (query.OrgId is not null && query.OrgId > 0)
        {
            await EnsureOrgAccessAsync(query.UserId, query.OrgId.Value, ct);
            orgIds = [query.OrgId.Value];
        }
        else
            orgIds = await GetUserOrgIdsAsync(query.UserId, ct);

        var taskQuery = Db.Set<TaskEntity>()
            .AsNoTracking()
            .Where(t => orgIds.Contains(t.Project.OrgId));

        if (query.ProjectId is not null && query.ProjectId > 0)
            taskQuery = taskQuery.Where(t => t.ProjId == query.ProjectId);
        if (query.Status is not null)
            taskQuery = taskQuery.Where(t => t.TaskStatus == query.Status);
        if (query.Priority is not null)
            taskQuery = taskQuery.Where(t => t.Priority == query.Priority);
        if (query.AssigneeId is not null && query.AssigneeId > 0)
            taskQuery = taskQuery.Where(t => t.Members.Any(m => m.UserId == query.AssigneeId));

        var term = query.Search?.Trim();
        if (!string.IsNullOrWhiteSpace(term))
            taskQuery = taskQuery.Where(t => t.TaskName.Contains(term) || t.TaskDescription.Contains(term));

        var page = NormalizePage(query.Page);
        var pageSize = NormalizePageSize(query.PageSize);
        var totalCount = await taskQuery.CountAsync(ct);

        var items = await ApplySort(taskQuery, query.SortBy, query.Descending)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(t => new TaskListItemDto(
                t.Id,
                t.ProjId,
                t.Project.ProjName,
                t.Project.OrgId,
                t.Project.Org.OrgName,
                t.TaskName,
                t.TaskDescription,
                t.TaskType,
                t.TaskStatus,
                t.Priority,
                t.TaskDeadline,
                t.TaskProgress,
                t.IsActive,
                t.Members
                    .Select(m => new TaskAssigneeDto(m.UserId, m.User.FirstName, m.User.LastName))
                    .ToList(),
                t.Members.Any(m => m.UserId == query.UserId),
                t.Members.Any(m => m.IsInProgress),
                t.CreatedAt,
                t.UpdatedAt)
            ).ToListAsync(ct);

        return new PagedResultDto<TaskListItemDto>(items, page, pageSize, totalCount);
    }
    public async Task<PagedResultDto<TaskListItemDto>> GetMyTasksAsync(GetMyTasksDto query,CancellationToken ct)
    {
        var orgIds = await GetUserOrgIdsAsync(query.UserId, ct);

        var taskQuery = Db.Set<TaskEntity>()
            .AsNoTracking()
            .Where(t => orgIds.Contains(t.Project.OrgId) && t.Members.Any(m => m.UserId == query.UserId));

        if (query.Status is not null)
            taskQuery = taskQuery.Where(t => t.TaskStatus == query.Status);
        if (query.Priority is not null)
            taskQuery = taskQuery.Where(t => t.Priority == query.Priority);

        var term = query.Search?.Trim();
        if (!string.IsNullOrWhiteSpace(term))
            taskQuery = taskQuery.Where(t => t.TaskName.Contains(term) || t.TaskDescription.Contains(term));

        var normalizedPage = NormalizePage(query.Page);
        var normalizedPageSize = NormalizePageSize(query.PageSize);
        var totalCount = await taskQuery.CountAsync(ct);

        var items = await taskQuery.OrderBy(t => t.TaskStatus == TaskStatusType.InProgress ? 0 : 1)
            .ThenBy(t => t.TaskDeadline)
            .Skip((normalizedPage - 1) * normalizedPageSize)
            .Take(normalizedPageSize)
            .Select(t => new TaskListItemDto(
                t.Id,
                t.ProjId,
                t.Project.ProjName,
                t.Project.OrgId,
                t.Project.Org.OrgName,
                t.TaskName,
                t.TaskDescription,
                t.TaskType,
                t.TaskStatus,
                t.Priority,
                t.TaskDeadline,
                t.TaskProgress,
                t.IsActive,
                t.Members
                    .Select(m => new TaskAssigneeDto(m.UserId, m.User.FirstName, m.User.LastName))
                    .ToList(),
                true,
                t.Members.Any(m => m.UserId == query.UserId && m.IsInProgress),
                t.CreatedAt,
                t.UpdatedAt)
            ).ToListAsync(ct);

        return new PagedResultDto<TaskListItemDto>(items, normalizedPage, normalizedPageSize, totalCount);
    }
    public async Task<List<TaskAssignmentDetailsDto>> GetTaskAssignmentsAsync(long taskId, long userId, CancellationToken ct)
    {
        var taskContext = await Db.Set<TaskEntity>()
            .AsNoTracking()
            .Where(t => t.Id == taskId)
            .Select(t => new { t.ProjId })
            .FirstOrDefaultAsync(ct);

        if (taskContext is null)
            throw new NotFoundException("شناسه تسک نامعتبر است!");

        await GetProjectContextAsync(taskContext.ProjId, userId, ct);

        return await Db.Set<TaskAssignment>()
            .AsNoTracking()
            .Where(a => a.TaskId == taskId)
            .OrderBy(a => a.CreatedAt)
            .ProjectTo<TaskAssignmentDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .ToListAsync(ct);
    }
    public async Task<TaskDetailsDto> GetTaskByIdAsync(long taskId, long userId, CancellationToken ct)
    {
        var taskDto = await Db.Set<TaskEntity>()
            .AsNoTracking()
            .Where(t => t.Id == taskId)
            .ProjectTo<TaskDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (taskDto is null)
            throw new NotFoundException("شناسه تسک نامعتبر است!");

        return taskDto;
    }
    public async Task<TaskInfoDetailsDto> GetTaskInfoByIdAsync(long taskInfoId, long userId, CancellationToken ct)
    {
        var taskInfoDto = await Db.Set<TaskInfo>()
            .AsNoTracking()
            .Where(ti => ti.Id == taskInfoId)
            .ProjectTo<TaskInfoDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (taskInfoDto is null)
            throw new NotFoundException("گزارش کاری با این شناسه یافت نشد!");

        return taskInfoDto;
    }

    private static IQueryable<TaskEntity> ApplySort(IQueryable<TaskEntity> query, string? sortBy, bool descending)
        => (sortBy?.Trim().ToLowerInvariant()) switch
        {
            "created" => descending
                ? query.OrderByDescending(t => t.CreatedAt)
                : query.OrderBy(t => t.CreatedAt),
            "updated" => descending
                ? query.OrderByDescending(t => t.UpdatedAt ?? t.CreatedAt)
                : query.OrderBy(t => t.UpdatedAt ?? t.CreatedAt),
            "priority" => descending
                ? query.OrderByDescending(t => t.Priority)
                : query.OrderBy(t => t.Priority),
            "progress" => descending
                ? query.OrderByDescending(t => t.TaskProgress)
                : query.OrderBy(t => t.TaskProgress),
            "name" => descending
                ? query.OrderByDescending(t => t.TaskName)
                : query.OrderBy(t => t.TaskName),
            _ => descending
                ? query.OrderByDescending(t => t.TaskDeadline)
                : query.OrderBy(t => t.TaskDeadline)
        };
}
