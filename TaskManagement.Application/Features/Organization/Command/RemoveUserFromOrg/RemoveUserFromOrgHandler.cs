using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.Organization.Command.RemoveUserFromOrg;
public class RemoveUserFromOrgHandler
    : IRequestHandler<RemoveUserFromOrgCommand>
{
    private readonly IUnitOfWork _uow;
    private readonly IOrganizationWriteService _organizationService;
    private readonly ICommonService _common;

    public RemoveUserFromOrgHandler(IOrganizationWriteService organizationService, ICommonService common, IUnitOfWork uow)
    {
        _organizationService = organizationService;
        _common = common;
        _uow = uow;
    }

    public async System.Threading.Tasks.Task Handle(RemoveUserFromOrgCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<RemoveUserOrgAppDto>(request);

        await _organizationService.RemoveUserFromOrgAsync(dto, ct);

        await _uow.SaveAsync(ct);
    }
}
