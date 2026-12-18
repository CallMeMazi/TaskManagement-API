using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public abstract class ReadServiceBase
{
    protected readonly ApplicationDbContext Db;

    protected ReadServiceBase(ApplicationDbContext db) => Db = db;

    protected async Task<List<long>> GetUserOrgIdsAsync(long userId, CancellationToken ct)
        => await Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .Where(m => m.UserId == userId)
            .Select(m => m.OrgId)
            .Distinct()
            .ToListAsync(ct);
    protected async System.Threading.Tasks.Task EnsureOrgAccessAsync(long userId, long orgId, CancellationToken ct)
    {
        var exists = await Db.Set<Organization>()
            .AsNoTracking()
            .AnyAsync(o => o.Id == orgId, ct);

        if (!exists)
            throw new NotFoundException("سازمانی با این شناسه یافت نشد!");

        var isMember = await Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .AnyAsync(m => m.OrgId == orgId && m.UserId == userId, ct);

        if (!isMember)
            throw new ForbiddenException("شما به این سازمان دسترسی ندارید!");
    }
    protected async Task<ProjectContext> GetProjectContextAsync(long projectId, long userId, CancellationToken ct)
    {
        var project = await Db.Set<Project>()
            .AsNoTracking()
            .Where(p => p.Id == projectId)
            .Select(p => new ProjectContext(p.Id, p.OrgId, p.Org.OrgName, p.ProjName, p.CreatorId))
            .FirstOrDefaultAsync(ct);

        if (project is null)
            throw new NotFoundException("پروژه‌ای با این شناسه یافت نشد!");

        await EnsureOrgAccessAsync(userId, project.OrgId, ct);

        return project;
    }
    protected static int NormalizePage(int page) => page < 1 ? 1 : page;
    protected static int NormalizePageSize(int pageSize) => pageSize is < 1 or > 100 ? 20 : pageSize;
}

public record ProjectContext(
    long Id,
    long OrgId,
    string OrgName,
    string ProjName,
    long CreatorId
);
