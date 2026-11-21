namespace TaskManagenemt.API.RequestModels.Organization;

public record CreateOrgRequest(
    string OrgName,
    string SecondOrgName,
    string OrgDescription,
    byte MaxUser
);