using MediatR;
using TaskManagement.Application.DTOs.RequestDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.Halper;
using TaskManagement.Application.Interfaces.Services.WriteServices;
using TaskManagement.Application.Interfaces.UnitOfWorks;

namespace TaskManagement.Application.Features.Organization.Command.LeaveUserFromOrg;
public class LeaveUserFromOrgHandler
    : IRequestHandler<LeaveUserFromOrgCommand>
{
    private readonly IUnitOfWork _uow;
    private readonly IOrganizationWriteService _organizationService;
    private readonly ICommonService _common;

    public LeaveUserFromOrgHandler(IOrganizationWriteService organizationService, ICommonService common, IUnitOfWork uow)
    {
        _organizationService = organizationService;
        _common = common;
        _uow = uow;
    }

    public async System.Threading.Tasks.Task Handle(LeaveUserFromOrgCommand request, CancellationToken ct)
    {
        var dto = _common.Mapper.Map<LeaveUserOrgAppDto>(request);

        await _organizationService.LeaveUserFromOrgAsync(dto, ct);

        await _uow.SaveAsync(ct);
    }
}
