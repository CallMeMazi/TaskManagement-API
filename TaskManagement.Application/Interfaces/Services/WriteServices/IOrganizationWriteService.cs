using TaskManagement.Application.DTOs.RequestDTOs.Organization;

namespace TaskManagement.Application.Interfaces.Services.WriteServices;
public interface IOrganizationWriteService
{
    Task AddUserToOrgAsync(AddUserOrgAppDto command, CancellationToken ct);
    Task ChangeOrgActivityAsync(ChangeActivityOrgAppDto command, CancellationToken ct);
    Task ChangeUserRoleToAdminAsync(ChangeUserRoleOrgAppDto command, CancellationToken ct);
    Task ChangeUserRoleToMemberAsync(ChangeUserRoleOrgAppDto command, CancellationToken ct);
    Task CreateOrgAsync(CreateOrgAppDto command, CancellationToken ct);
    Task LeaveUserFromOrgAsync(LeaveUserOrgAppDto command, CancellationToken ct);
    Task RemoveUserFromOrgAsync(RemoveUserOrgAppDto command, CancellationToken ct);
    Task SoftDeleteOrgAsync(DeleteOrgAppDto command, CancellationToken ct);
    Task UpdateOrgAsync(UpdateOrgAppDto command, CancellationToken ct);
}
