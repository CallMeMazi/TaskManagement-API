using TaskManagement.Application.DTOs.RequestDTOs.Invitatoin;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;
using TaskManagement.Application.Utilities.Exceptions;
using TaskManagement.Common.Helpers;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Enums.Statuses;
using TaskManagement.Domain.Interface.Services;

namespace TaskManagement.Application.Services.WriteServices;
public class InvitationWriteService : IInvitationWriteService
{
    private readonly IUnitOfWork _uow;
    private readonly IInvitationDomainService _invitationDomainService;

    public InvitationWriteService(IUnitOfWork uow, IInvitationDomainService invitationDomainService)
    {
        _uow = uow;
        _invitationDomainService = invitationDomainService;
    }

    public async Task<string> GenerateInviteLinkByUserIdAsync(CreateOrgInvitatoinAppDto command, CancellationToken ct)
    {
        var user = await _uow.User.GetByFilterAsync(u => u.MobileNumber == command.UserMobileNumber, false, ct);
        if (user.IsNullParameter())
            throw new NotFoundException("شماره موبایل کاربر نامعتبر است!");

        await _invitationDomainService.EnsureCanGenerateInviteLinkAsync(command.OrgId, command.OrgOwnerId, user!.Id, ct);

        var invatation = new OrganizationInvitation(command.OrgId, user!.Id);

        await _uow.Invitation.AddAsync(invatation, ct);

        return invatation.Token;
    }
    public async Task<long> AcceptInvitationAsync(AcceptOrgInvitationAppDto command, CancellationToken ct)
    {
        if (!await _uow.User.IsEntityExistByFilterAsync(u => u.Id == command.UserId, ct))
            throw new Exception($"user by {command.UserId} ID was not found. in {nameof(AcceptInvitationAsync)} method!");

        var invitation = await _uow.Invitation.GetByFilterAsync(oi =>
            oi.Token == command.Token
            && oi.UserId == command.UserId
            && oi.Status == OrgInvitationStatusType.Pending
            && oi.ExpiredAt > DateTime.Now,
            true,
            ct
        );
        if (invitation.IsNullParameter())
            throw new ValidationFailureException("لینک نامعتبر است!");

        invitation!.AcceptInvite();

        return invitation.OrgId;
    }
    public async System.Threading.Tasks.Task RevokeInvitationAsync(RevokeOrgInvitationAppDto command, CancellationToken ct)
    {
        var invitation = await _uow.Invitation.GetByFilterWithOrgAsync(oi =>
            oi.Id == command.InvitationId
            && oi.Status == OrgInvitationStatusType.Pending,
            true,
            ct
        );
        if (invitation.IsNullParameter())
            throw new NotFoundException("درخواست دعوت فعالی با این شناسه پیدا نشد!");

        if (invitation!.Org.OwnerId != command.OrgOwnerId)
            throw new ForbiddenException("شما مالک این سازمان نیستید!");

        invitation.RevokedInvite();
    }
}
