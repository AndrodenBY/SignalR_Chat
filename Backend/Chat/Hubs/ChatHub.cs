using System.Text.Json;
using Chat.Interfaces;
using Chat.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.Extensions.Caching.Distributed;

namespace Chat.Hubs;

public class ChatHub(IDistributedCache cache) : Hub<IClient>
{
    public async Task Join(UserConnection connection)
    {
        var connectionId = Context.ConnectionId;
        await Groups.AddToGroupAsync(connectionId, connection.Room);
            
        var stringConnection = JsonSerializer.Serialize(connection);
        await cache.SetStringAsync(connectionId, stringConnection);

        var joinMessage = $"{connection.UserName} has joined this chat";
        await Clients
            .Group(connection.Room)
            .ReceiveMessage("Info", joinMessage);
    }   

    public async Task SendMessage(string message)
    {
        var stringConnection = await cache.GetAsync(Context.ConnectionId);
        var connection = JsonSerializer.Deserialize<UserConnection>(stringConnection);

        if (connection is not null)
        {
            await Clients
                .Group(connection.Room)
                .ReceiveMessage(connection.UserName, message);
        }
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var connectionId = Context.ConnectionId;
        var stringConnection = await cache.GetAsync(connectionId);
        var connection = JsonSerializer.Deserialize<UserConnection>(stringConnection);
        
        if (connection is not null)
        {
            var leftMessage = $"{connection.UserName} has left this chat";
            
            await cache.RemoveAsync(connectionId);
            await Groups.RemoveFromGroupAsync(connectionId, connection.Room);
            
            await Clients
                .Group(connection.Room)
                .ReceiveMessage("Info", leftMessage);
        }
        
        await base.OnDisconnectedAsync(exception);
    }
}
