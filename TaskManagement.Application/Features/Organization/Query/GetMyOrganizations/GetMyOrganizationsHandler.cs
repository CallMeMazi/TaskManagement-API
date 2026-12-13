using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;
using TaskManagement.Application.Interfaces.Services.ReadService;

namespace TaskManagement.Application.Features.Organization.Query.GetMyOrganizations;

public class GetMyOrganizationsHandler
    : IRequestHandler<GetMyOrganizationsQuery, List<OrgListItemDto>>
{
    private readonly IOrganizationReadService _readService;

    public GetMyOrganizationsHandler(IOrganizationReadService readService)
        => _readService = readService;

    public Task<List<OrgListItemDto>> Handle(GetMyOrganizationsQuery request, CancellationToken ct)
        => _readService.GetMyOrganizationsAsync(request.UserId, request.Search, ct);
}
