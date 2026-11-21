namespace TaskManagenemt.API.RequestModels.Project;

public record CreateProjectRequest(
    string ProjName,
    string ProjDescription,
    long OrgId,
    byte MaxUser,
    byte MaxTask,
    List<long>? UserIds
);
