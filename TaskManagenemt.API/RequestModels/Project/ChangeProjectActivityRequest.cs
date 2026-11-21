namespace TaskManagenemt.API.RequestModels.Project;

public record ChangeProjectActivityRequest(
    bool IsActive,
    string UserPassword
);
