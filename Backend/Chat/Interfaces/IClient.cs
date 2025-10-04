namespace Chat.Interfaces;

public interface IClient
{
    public Task ReceiveMessage(string userName, string message);
}
