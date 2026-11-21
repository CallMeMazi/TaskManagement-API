namespace TaskManagenemt.API.RequestModels.Task;

public record AssignUserToTaskRequest(
    long UserId,
    long ProjectId
);
