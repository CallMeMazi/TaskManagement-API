namespace TaskManagenemt.API.RequestModels.User;

public record UpdateMeRequest(
    string Email,
    string FirstName,
    string LastName
);
