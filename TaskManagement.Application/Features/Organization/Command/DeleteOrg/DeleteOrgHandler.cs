using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;

namespace TaskManagement.Application.Features.Organization.Command.DeleteOrg;
public class DeleteOrgHandler
    : IRequestHandler<DeleteOrgCommand>
{
    private readonly IOrganizationWriteService _organizationService;
    private readonly ICommonService _common;

    public DeleteOrgHandler(IOrganizationWriteService organizationService, ICommonService common)
    {
        _organizationService = organizationService;
        _common = common;
    }

    public System.Threading.Tasks.Task Handle(DeleteOrgCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<DeleteOrgAppDto>(request);

        return _organizationService.SoftDeleteOrgAsync(dto, ct);
    }
}
