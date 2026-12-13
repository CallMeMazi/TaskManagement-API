using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Organization.Query.GetOrgById;
public class GetOrgByIdHandler
    : IRequestHandler<GetOrgByIdQuery, OrgDetailsDto>
{
    private readonly IOrganizationReadService _readService;

    public GetOrgByIdHandler(IOrganizationReadService readService)
        => _readService = readService;

    public Task<OrgDetailsDto> Handle(GetOrgByIdQuery request, CancellationToken ct)
        => _readService.GetOrgByIdAsync(request.OrgId, request.UserId, ct);
}
