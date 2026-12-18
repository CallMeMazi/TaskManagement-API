using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class OrganizationReadService(ApplicationDbContext db, ICommonService _commonService)
    : ReadServiceBase(db), IOrganizationReadService
{
    public async Task<List<OrgListItemDto>> GetMyOrganizationsAsync(long userId, string? search, CancellationToken ct)
    {
        var term = search?.Trim();

        var query = Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .Where(om => om.UserId == userId)
            .Select(om => new { om.Org, om.Role });

        if (!string.IsNullOrWhiteSpace(term))
            query = query.Where(x =>
                x.Org.OrgName.Contains(term) ||
                x.Org.SecondOrgName.Contains(term) ||
                x.Org.OrgCode.Contains(term));

        var rows = await query
            .OrderByDescending(x => x.Org.CreatedAt)
            .ToListAsync(ct);

        if (rows.Count == 0)
            return [];

        var orgIds = rows.Select(r => r.Org.Id).ToList();

        var memberCounts = await Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .Where(m => orgIds.Contains(m.OrgId))
            .GroupBy(m => m.OrgId)
            .Select(g => new { OrgId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.OrgId, x => x.Count, ct);

        var projectCounts = await Db.Set<Project>()
            .AsNoTracking()
            .Where(p => orgIds.Contains(p.OrgId))
            .GroupBy(p => p.OrgId)
            .Select(g => new { OrgId = g.Key, Count = g.Count() })
            .ToDictionaryAsync(x => x.OrgId, x => x.Count, ct);

        return rows.Select(row => new OrgListItemDto(
            row.Org.Id,
            row.Org.OrgName,
            row.Org.SecondOrgName,
            row.Org.OrgCode,
            row.Org.OrgDescription,
            row.Org.IsActive,
            row.Org.MaxUsers,
            memberCounts.GetValueOrDefault(row.Org.Id),
            projectCounts.GetValueOrDefault(row.Org.Id),
            row.Role,
            row.Org.OwnerId == userId,
            row.Org.CreatedAt)
        ).ToList();
    }
    public async Task<List<OrgMemberListItemDto>> GetOrgMembersAsync(long orgId, long userId, string? search, CancellationToken ct)
    {
        await EnsureOrgAccessAsync(userId, orgId, ct);

        var term = search?.Trim();

        var query = Db.Set<OrganizationMemberShip>()
            .AsNoTracking()
            .Where(om => om.OrgId == orgId)
            .Select(om => new
            {
                om.User.Id,
                om.User.FirstName,
                om.User.LastName,
                om.User.MobileNumber,
                om.User.Email,
                om.Role,
                om.CreatedAt
            });

        if (!string.IsNullOrWhiteSpace(term))
            query = query.Where(x =>
                x.FirstName.Contains(term) ||
                x.LastName.Contains(term) ||
                x.MobileNumber.Contains(term) ||
                x.Email.Contains(term));

        var rows = await query.ToListAsync(ct);

        return rows.OrderBy(x => x.Role)
            .ThenBy(x => x.FirstName)
            .Select(x => new OrgMemberListItemDto(
                x.Id,
                x.FirstName,
                x.LastName,
                x.MobileNumber,
                x.Email,
                x.Role,
                x.CreatedAt)
            ).ToList();
    }
    public async Task<OrgDetailsDto> GetOrgByIdAsync(long id, long userId, CancellationToken ct)
    {
        var orgDto = await Db.Set<Organization>()
            .AsNoTracking()
            .Where(o => o.Id == id)
            .ProjectTo<OrgDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (orgDto is null)
            throw new NotFoundException("سازمانی با این شناسه یافت نشد!");

        return orgDto;
    }
    public async Task<OrgDetailsDto> GetOrgByCodeAsync(string orgCode, long userId, CancellationToken ct)
    {
        var orgDto = await Db.Set<Organization>()
            .AsNoTracking()
            .Where(o => o.OrgCode == orgCode)
            .ProjectTo<OrgDetailsDto>(_commonService.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (orgDto is null)
            throw new NotFoundException("سازمانی با این کد یافت نشد!");

        return orgDto;
    }
}
