using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;

namespace TaskManagement.Application.Features.Project.Query.GetProjectMembers;

public record GetProjectMembersQuery(long ProjectId, long UserId)
    : IRequest<List<ProjectMemberListItemDto>>;
