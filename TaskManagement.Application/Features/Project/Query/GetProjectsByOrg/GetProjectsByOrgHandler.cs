using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Project;
using TaskManagement.Application.DTOs.ResponseDTOs.Project;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Project.Query.GetProjectsByOrg;

public class GetProjectsByOrgHandler
    : IRequestHandler<GetProjectsByOrgQuery, List<ProjectListItemDto>>
{
    private readonly IProjectReadService _readService;
    private readonly ICommonService _commonService;

    public GetProjectsByOrgHandler(IProjectReadService readService, ICommonService commonService)
    {
        _readService = readService;
        _commonService = commonService;
    }

    public Task<List<ProjectListItemDto>> Handle(GetProjectsByOrgQuery request, CancellationToken ct)
    {
        var dto = _commonService.Mapper.Map<GetProjectsByOrgDto>(request);
        return _readService.GetProjectsAsync(dto, ct);
    }
}
