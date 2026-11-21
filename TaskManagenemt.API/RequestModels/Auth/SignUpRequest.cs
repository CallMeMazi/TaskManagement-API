namespace TaskManagenemt.API.RequestModels.Auth;

public record SignUpRequest(
    string MobileNumber,
    string Email,
    string Password,
    string ConfirmPassword,
    string FirstName,
    string LastName
);
