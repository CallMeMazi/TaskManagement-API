namespace TaskManagenemt.API.RequestModels.Task;

public record UpdateTaskRequest(
    string TaskName,
    string TaskDescription,
    DateTime TaskDeadLine
);
