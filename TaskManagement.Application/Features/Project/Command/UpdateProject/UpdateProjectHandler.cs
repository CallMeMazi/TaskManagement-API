using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Project;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.Project.Command.UpdateProject;
public class UpdateProjectHandler
    : IRequestHandler<UpdateProjectCommand>
{
    private readonly IUnitOfWork _uow;
    private readonly IProjectWriteService _projectService;
    private readonly ICommonService _common;

    public UpdateProjectHandler(IProjectWriteService projectService, ICommonService common, IUnitOfWork uow)
    {
        _projectService = projectService;
        _common = common;
        _uow = uow;
    }

    public async System.Threading.Tasks.Task Handle(UpdateProjectCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<UpdateProjectAppDto>(request);

        await _projectService.UpdateProjectAsync(dto, ct);

        await _uow.SaveAsync(ct);
    }
}
