using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagement.Application.Features.Project.Query.GetProjectsByOrg;

public record GetProjectsByOrgQuery(
    long OrgId,
    long UserId,
    string? Search,
    ProjectStatusType? Status
) : IRequest<List<ProjectListItemDto>>;
