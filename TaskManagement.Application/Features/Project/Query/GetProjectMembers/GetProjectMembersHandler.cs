using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Project.Query.GetProjectMembers;

public class GetProjectMembersHandler
    : IRequestHandler<GetProjectMembersQuery, List<ProjectMemberListItemDto>>
{
    private readonly IProjectReadService _readService;

    public GetProjectMembersHandler(IProjectReadService readService)
        => _readService = readService;

    public Task<List<ProjectMemberListItemDto>> Handle(GetProjectMembersQuery request, CancellationToken ct)
        => _readService.GetProjectMembersAsync(request.ProjectId, request.UserId, ct);
}
