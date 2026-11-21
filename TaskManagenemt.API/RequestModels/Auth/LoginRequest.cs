namespace TaskManagenemt.API.RequestModels.Auth;

public record LoginRequest(
    string MobileNumber,
    string Password
);