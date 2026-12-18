using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Project.Query.GetProjectById;
public class GetProjectByIdHandler
    : IRequestHandler<GetProjectByIdQuery, ProjectDetailsDto>
{
    private readonly IProjectReadService _readService;

    public GetProjectByIdHandler(IProjectReadService readService)
    {
        _readService = readService;
    }

    public Task<ProjectDetailsDto> Handle(GetProjectByIdQuery request, CancellationToken ct)
        => _readService.GetProjectByIdAsync(request.ProjectId, request.UserId, ct);
}
