namespace TaskManagement.Application.DTOs.RequestDTOs.Organization;
public record AddUserOrgAppDto(
    long UserId,
    long OrgId,
    long? RequesterId = null
);
