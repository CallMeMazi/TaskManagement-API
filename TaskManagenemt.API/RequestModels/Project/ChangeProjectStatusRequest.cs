using TaskManagement.Domain.Enums.Statuses;

namespace TaskManagenemt.API.RequestModels.Project;

public record ChangeProjectStatusRequest(
    ProjectStatusType ProjectStatus,
    string UserPassword
);
