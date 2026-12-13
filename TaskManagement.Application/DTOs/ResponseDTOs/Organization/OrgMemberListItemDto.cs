using TaskManagement.Domain.Enums.Roles;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Organization;

public record OrgMemberListItemDto(
    long UserId,
    string FirstName,
    string LastName,
    string MobileNumber,
    string Email,
    OrganizationRole Role,
    DateTime JoinedAt
);
