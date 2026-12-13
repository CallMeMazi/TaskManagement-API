using MediatR;
using TaskManagement.Application.DTOs.ResponseDTOs.Organization;

namespace TaskManagement.Application.Features.Organization.Query.GetMyOrganizations;

public record GetMyOrganizationsQuery(long UserId, string? Search)
    : IRequest<List<OrgListItemDto>>;
