namespace TaskManagenemt.API.RequestModels.Project;

public record UpdateProjectRequest(
    string ProjName,
    string ProjDescription
);
