
9 Oct 2025 / 00:29

Status: #started

Tags: [[SignalR Topics - Presentation]]

---
#### Hub class
>[!Definition]
>*Hub* - абстрактный класс на стороне сервера, необходимый для взаимодействий
>- Для определения *Hub* нужно использовать - `app.MapHub<ChatHub>("/chat");`
>- Жизненный цикл хаба - *Transient*
>
>**Клиент вызвал метод** → **SignalR создал ChatHub** → **Метод выполнен** → **ChatHub уничтожен**


```csharp
public abstract class Hub : IDisposable
{
	public HubCallerContext Context { get; set; } 
	public IHubCallerClients Clients { get; set; } 
	public IGroupManager Groups { get; set; }
}

//Dispose()
//OnConnectedAsync() 
//OnDisconnectedAsync(Exception? exception)
```

---
#### Hub.Context
>[!Tip]
>*HubCallerContext* - класс, предоставляющий информацию о текущем подключении клиента к хабу
>- `ConnectionId` - уникальный идентификатор подключения
>- `UserIdentifier` - идентификатор пользователя(*ClaimTypes.NameIdentifier* объекта *ClaimsPrincipal*), ассоциированного с этим подключением(receiver или sender)
>- `User` - объект *ClaimsPrincipal* ассоциированный с данным пользователем, по сути аналог *HttpContext.User*
>- `Items` - данные определенного клиента в данном подключении
>- `ConnectionAborted` - объект *CancellationToken* нужных для извещения о закрытии подключения
>
>Методы
>- `Abort()` - принудительно завершить подключение
>- `GetHttpContext()` - вернуть объект *HttpContext* данного подключения

```csharp
public abstract class HubCallerContext
{
    public abstract string ConnectionId { get; }
    public abstract string? UserIdentifier { get; }
    public abstract ClaimsPrincipal? User { get; }
    public abstract IDictionary<string, string> Items { get; }
    public abstract CancellationToken ConnectionAborted { get; }
    
    public abstract void Abort();
    public abstract HttpContext? GetHttpContext();
}

```

---
#### Hub.Clients
>[!Tip]
>`IHubCallerClient` - представляет собой *Clients* у класса *Hub*
>- `All` - все подключенные клиенты
>- `Caller` - текущий клиент, который обратился к хабу
>- `Others` - остальные клиенты, кроме текущего, который обратился к хабу
>
>Методы
>- `AllExcept(IReadOnlyList<string> excludedConnectionIds)` - все клиенты, кроме тех, чьи id передаются в метод
>- `Client(string connectionId)` - вызов метода у клиента по id подключения
>- `Clients(IReadOnlyList<string> connectionIds)` - вызов метода у клиентов, чьи id были переданы в метод
>- `Group(string groupName)` - вызов метода у группы с переданным именем
>- `Groups(IReadOnlyList<string> groupNames)` - вызов метода у групп с переданными именами
>- `GroupExcept(string groupName, IReadOnlyList<string> excludedConnectionIds)` - вызвать метод у группы с переданным именем, за исключением клиентов, чьи id были переданы во втором аргументе
>- `OthersInGroup(string groupName)` - вызывать метод у клиентов из передаваемой группы за исключением текущего клиента
>- `User(string userId)` - вызов метода у пользователя по id
>- `Users(IReadOnlyList<string> userIds)` - вызов метода у пользователей по их переданным id

```csharp
public interface IHubCallerClients
{
    IClientProxy All { get; }
    IClientProxy Caller { get; }
    T Others { get; }

    IClientProxy OthersInGroup(string groupName);
    IClientProxy AllExcept(IReadOnlyList<string> excludedConnectionIds);
    IClientProxy Group(string groupName);
    IClientProxy GroupExcept(string groupName, IReadOnlyList<string> excludedConnectionIds);
    IClientProxy Groups(IReadOnlyList<string> groupNames);
    IClientProxy User(string userId);
    IClientProxy Users(IReadOnlyList<string> userIds);
    IClientProxy Client(string connectionId);
    IClientProxy Clients(IReadOnlyList<string> connectionIds);
}
```

>[!Important]
>`IClientProxy` - интерфейс, через который хаб отправляет команды клиенту. Без него *Clients* не смог бы отправлять сообщения
>
>- *`IClientProxy`* - объект, который знает, как вызвать метод на клиенте
>- *`Client`* -  маршрутизатор, который выбирает кому отправить сообщение, вызывает *IClientProxy* который уже сам отправляет сообщение нужному клиенту
>
>*Clients* выбирает получателя → *IClientProxy* вызывает метод у этого получателя

---
#### Hub.Groups
>[!Tip]
>*IGroupManager* - интерфейс для работы с группами
>- `AddToGroupAsync(string connectionId, string groupName, CancellationToken cancellationToken)` - добавить подключение к определенной группе
>- `RemoveFromGroupAsync(string connectionId, string groupName, CancellationToken cancellationToken)` - удалить подключение из определенной группы

```csharp
public interface IGroupManager
{
    Task AddToGroupAsync(string connectionId, string groupName, CancellationToken cancellationToken);

    Task RemoveFromGroupAsync(string connectionId, string groupName, CancellationToken cancellationToken);
}
```


## Reference
----------------------------------------------------------------
- *Основы SignalR, Metanit - https://metanit.com/sharp/signalr/1.1.php
- *Hub Class, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hub?view=aspnetcore-9.0
- *HubCallerContext Class, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.hubcallercontext?view=aspnetcore-9.0
- *IHubCallerClients Interface, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.ihubcallerclients?view=aspnetcore-9.0
- *IClientProxy Interface, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.iclientproxy?view=aspnetcore-9.0
- *IGroupManager Interface, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.igroupmanager?view=aspnetcore-9.0


