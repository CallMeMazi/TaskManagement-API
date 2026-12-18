using TaskManagement.Application.DTOs.RequestDTOs.User;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;
using TaskManagement.Common.Helpers;
using TaskManagement.Domain.Entities.BaseEntities;
using TaskManagement.Domain.Interface.Services;

namespace TaskManagement.Application.Services.WriteServices;

public class UserWriteService : IUserWriteService
{
    private readonly IUnitOfWork _uow;
    private readonly IUserDomainService _userDomainService;
    private readonly ICommonService _common;

    public UserWriteService(IUnitOfWork unitOfWork, IUserDomainService userDomainService, ICommonService commonService)
    {
        _uow = unitOfWork;
        _userDomainService = userDomainService;
        _common = commonService;
    }

    public async Task<long> CreateUserAsync(CreateUserAppDto command, CancellationToken ct)
    {
        // Check mobile number exist
        await _userDomainService.EnsureCanCreateUserAsync(command.MobileNumber, ct);

        var userPassHash = _common.Password.Hash(command.Password).Result;
        var user = _common.Mapper.Map<User>(command, opt => opt.Items[nameof(User.PasswordHash)] = userPassHash);

        await _uow.User.AddAsync(user, ct);

        return user.Id;
    }
    public async System.Threading.Tasks.Task UpdateUserAsync(UpdateUserAppDto command, CancellationToken ct)
    {
        var user = await _uow.User.GetByIdAsync(command.UserId, true, ct);
        if (user.IsNullParameter())
            throw new Exception($"user by {command.UserId} ID was not found. in {nameof(UpdateUserAsync)} method!");

        user!.UpdateUser(command.Email, command.FirstName, command.LastName);
    }
    public async System.Threading.Tasks.Task SoftDeleteUserAsync(DeleteUserAppDto command, CancellationToken ct)
    {
        // This method use SP (Stored Procedure)

        var user = await _uow.User.GetByIdAsync(command.UserId, false, ct);
        if (user.IsNullParameter())
            throw new Exception($"user by {command.UserId} ID was not found. in {nameof(SoftDeleteUserAsync)} method!");

        _common.Password.VerifyAndCheck(user!.PasswordHash, command.Password, "رمز عبور اشتباه است!");

        // Check user has org
        // Check user in org
        await _userDomainService.EnsureCanDeleteUserAsync(command.UserId, ct);

        // Delete User (SP)
        // Delete all UserTokens By UserId (SP)
        // Delete All Orgs By UserId (SP)
        // Delete All OrgMemberships By OrgId (SP)
        // Delete All OrgInvitation By OrgId (SP)
        // Delete All Projects By OrgId (SP)
        // Delete All ProjectMemberships By ProjectId (SP)
        // Delete All Tasks By ProjectId (SP)
        // Delete All TaskAssignments By ProjectId (SP)
        // Delete All TaslInfos By TaskId (SP)
        await _uow.User.SoftDeleteUserSpAsync(user.Id, ct);
    }
    public async System.Threading.Tasks.Task ChangePasswordUserAsync(ChangePasswordUserAppDto command, CancellationToken ct)
    {
        var user = await _uow.User.GetByIdAsync(command.UserId, true, ct);
        if (user.IsNullParameter())
            throw new Exception($"user by {command.UserId} ID was not found. in {nameof(ChangePasswordUserAsync)} method!");

        _common.Password.VerifyAndCheck(user!.PasswordHash, command.OldPassword, "رمز عبور اشتباه است!");

        user.ChangeUserPassword(_common.Password.Hash(command.NewPassword).Result!);
    }
    public async System.Threading.Tasks.Task IncreaseUserPointsAsync(long id, CancellationToken ct)
    {
        var user = await _uow.User.GetByIdAsync(id, true, ct);
        if (user.IsNullParameter())
            throw new Exception($"user by {id} ID was not found. in {nameof(IncreaseUserPointsAsync)} method!");

        user!.IncreaseOrDecreasePoints(_common.AppSettings.UserSetting.PositiveUserPoints);
    }
    public async System.Threading.Tasks.Task DecreaseUserPointsAsync(long id, CancellationToken ct)
    {
        var user = await _uow.User.GetByIdAsync(id, true, ct);
        if (user.IsNullParameter())
            throw new Exception($"user by {id} ID was not found. in {nameof(DecreaseUserPointsAsync)} method!");

        user!.IncreaseOrDecreasePoints(_common.AppSettings.UserSetting.NegativeUserPoints);
    }
}