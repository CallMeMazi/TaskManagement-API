using AutoMapper.QueryableExtensions;
using Microsoft.EntityFrameworkCore;
using TaskManagement.Application.DTOs.ResponseDTOs.Invitation;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Infrastructure.Persistence.DbContexts;

namespace TaskManagement.Infrastructure.Services.ReadServices;

public class InvitationReadService(ApplicationDbContext db, ICommonService _commonSerivce)
    : ReadServiceBase(db), IInvitationReadService
{
    public async Task<List<OrgInvitationListItemDto>> GetOrgInvitationsAsync(long orgId, long userId, CancellationToken ct)
    {
        var org = await Db.Set<Organization>()
            .AsNoTracking()
            .Where(o => o.Id == orgId)
            .Select(o => new { o.Id, o.OwnerId })
            .FirstOrDefaultAsync(ct);

        if (org is null)
            throw new NotFoundException("سازمانی با این شناسه یافت نشد!");

        if (org.OwnerId != userId)
            throw new ForbiddenException("فقط مالک سازمان می‌تواند دعوت‌نامه‌ها را مدیریت کند!");

        return await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.OrgId == orgId)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new OrgInvitationListItemDto(
                i.Id,
                i.OrgId,
                i.UserId,
                i.User.FirstName,
                i.User.LastName,
                i.User.MobileNumber,
                i.Token,
                i.Status,
                i.ExpiredAt,
                i.RevokedAt,
                i.CreatedAt)
            ).ToListAsync(ct);
    }
    public async Task<List<MyInvitationListItemDto>> GetMyInvitationsAsync(long userId, CancellationToken ct)
        => await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.UserId == userId)
            .OrderByDescending(i => i.CreatedAt)
            .Select(i => new MyInvitationListItemDto(
                i.Id,
                i.OrgId,
                i.Org.OrgName,
                i.Org.SecondOrgName,
                i.Org.OrgDescription,
                i.Token,
                i.Status,
                i.ExpiredAt,
                i.CreatedAt)
            ).ToListAsync(ct);
    public async Task<OrgInvitationDetailsDto> GetOrgInvitationByIdAsync(long id, CancellationToken ct)
    {
        var invitationDto = await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.Id == id)
            .ProjectTo<OrgInvitationDetailsDto>(_commonSerivce.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (invitationDto is null)
            throw new NotFoundException("درخواست دعوتی با این آیدی وجود ندارد!");

        return invitationDto;
    }
    public async Task<OrgInvitationDetailsDto> GetPendingOrgInvitationByIdAsync(long id, CancellationToken ct)
    {
        var invitationDto = await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.Id == id && i.Status == OrgInvitationStatusType.Pending)
            .ProjectTo<OrgInvitationDetailsDto>(_commonSerivce.Mapper.ConfigurationProvider)
            .FirstOrDefaultAsync(ct);

        if (invitationDto is null)
            throw new NotFoundException("درخواست دعوت فعالی با این آیدی وجود ندارد!");

        return invitationDto;
    }
    public async Task<List<OrgInvitationDetailsDto>> GetAllOrgInvitationByOrgIdAsync(long orgId, CancellationToken ct)
    {
        var invitationsDto = await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.OrgId == orgId)
            .ProjectTo<OrgInvitationDetailsDto>(_commonSerivce.Mapper.ConfigurationProvider)
            .ToListAsync(ct);

        if (invitationsDto is null || !invitationsDto.Any())
            throw new NotFoundException("درخواست دعوتی با این آیدی سازمان وجود ندارد!");

        return invitationsDto;
    }
    public async Task<List<OrgInvitationDetailsDto>> GetAllPendingOrgInvitationByOrgIdAsync(long orgId, CancellationToken ct)
    {
        var invitationsDto = await Db.Set<OrganizationInvitation>()
            .AsNoTracking()
            .Where(i => i.OrgId == orgId && i.Status == OrgInvitationStatusType.Pending)
            .ProjectTo<OrgInvitationDetailsDto>(_commonSerivce.Mapper.ConfigurationProvider)
            .ToListAsync(ct);

        if (invitationsDto is null || !invitationsDto.Any())
            throw new NotFoundException("درخواست دعوت فعالی با این آیدی سازمان وجود ندارد!");

        return invitationsDto;
    }
}
