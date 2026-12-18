using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Project;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;

namespace TaskManagement.Application.Features.Project.Command.DeleteProject;
public class DeleteProjectHandler
    : IRequestHandler<DeleteProjectCommand>
{
    private readonly IProjectWriteService _projectService;
    private readonly ICommonService _common;

    public DeleteProjectHandler(IProjectWriteService projectService, ICommonService common)
    {
        _projectService = projectService;
        _common = common;
    }

    public System.Threading.Tasks.Task Handle(DeleteProjectCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<UserProjectAppDto>(request);

        return _projectService.SoftDeleteProjectAsync(dto, ct);
    }
}
