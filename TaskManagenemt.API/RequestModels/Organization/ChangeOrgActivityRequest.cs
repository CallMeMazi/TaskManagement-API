namespace TaskManagenemt.API.RequestModels.Organization;

public record ChangeOrgActivityRequest(
    bool IsActive,
    string OwnerPassword
);