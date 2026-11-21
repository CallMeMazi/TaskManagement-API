namespace TaskManagenemt.API.RequestModels.Organization;

public record UpdateOrgRequest(
    string OrgName,
    string SecondOrgName,
    string OrgDescription
);