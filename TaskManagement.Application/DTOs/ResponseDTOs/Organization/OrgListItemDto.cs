using TaskManagement.Domain.Enums.Roles;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Organization;

public record OrgListItemDto(
    long Id,
    string OrgName,
    string SecondOrgName,
    string OrgCode,
    string OrgDescription,
    bool IsActive,
    byte MaxUsers,
    int MemberCount,
    int ProjectCount,
    OrganizationRole MyRole,
    bool IsOwner,
    DateTime CreatedAt
);
