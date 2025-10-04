using Chat;
using Chat.Hubs;

var builder = WebApplication.CreateBuilder(args);

builder.Services.RegisterChatDependencies(builder.Configuration);

var app = builder.Build();

app.UseCors();

app.MapHub<ChatHub>("/chat");

await app.RunAsync();
