using TaskManagement.Domain.Enums.Roles;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.DTOs.ResponseDTOs.Project;

public record ProjectListItemDto(
    long Id,
    long OrgId,
    string OrgName,
    string ProjName,
    string ProjDescription,
    byte ProjProgress,
    ProjectStatusType ProjStatus,
    bool IsActive,
    DateTime ProjStartAt,
    DateTime? ProjEndAt,
    byte ProjMaxUsers,
    byte ProjMaxTasks,
    int MemberCount,
    int TaskCount,
    int OpenTaskCount,
    int FinishedTaskCount,
    ProjectRole? MyRole,
    bool IsCreator,
    DateTime CreatedAt
);
