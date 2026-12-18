using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Invitation;

public record MyInvitationListItemDto(
    long Id,
    long OrgId,
    string OrgName,
    string SecondOrgName,
    string OrgDescription,
    string Token,
    OrgInvitationStatusType Status,
    DateTime ExpiredAt,
    DateTime CreatedAt
);
