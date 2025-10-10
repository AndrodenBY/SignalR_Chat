---
aliases:
---

4 Oct 2025 / 21:29

Status: #started

Tags: [[SignalR Topics - Presentation]]

---
#### Hub VS IHubContext
>[!Note]
>*IHubContext* - инфраструктурный интерфейс, который позволяет отправлять сообщения клиентам и управлять группами, вне хаба
>- Входящие данные для сообщения, при использовании `IHubContext` будет обрабатывать не *ChatHub*, а *UsersController*
>
>Происходит разделение ответственности, при котором:
>- *Хаб* - используется для подключения
>- *Эндпоинт* - используется для обработки данных
>- *IHubContext* - используется для доставки сообщений
>

```csharp
public interface IHubContext<THub>
    where THub : Hub
{
    IHubClients Clients { get; }
    IGroupManager Groups { get; }
}
```
- Нет `Context` - нет текущего соединения
- Нет `Caller` - нет вызывающего клиента
- Нет `ConnectionId` - нет конкретного подключения
- Нет `Others` - нет понятия "все кроме"

```csharp
public interface IHubClients
{
    IClientProxy All { get; }
	//Методы как в IHubCallerClient
}
```

---
#### Различия Hub и IHubContext
*Hub* - точка входа для подключённых клиентов
- Клиенты подключаются к `ChatHub`
- Сервер вызывает методы на клиентах через `Clients.All.SendAsync(...)`
- Клиенты могут вызывать методы на сервере (`SendMessage`, `JoinRoom`, и т.д.)
- Всё происходит **внутри Hub-класса**, который живёт в SignalR pipeline

*IHubContext* - внешний доступ к SignalR, для отправки сообщений из любого места приложения
- Уведомления часто инициируются **вне SignalR pipeline** - например, из контроллера, фоновой задачи, сервиса
- В таких случаях нет доступа к `Hub`, но можно получить `IHubContext<T>` через DI  
- Это позволяет отправлять сообщения клиентам, не находясь внутри `Hub`

>[!Note]
>`IHubContext<T>` - это singleton-сервис, зарегистрированный в DI контейнере SignalR
>- Создаётся один раз при запуске приложения
>- Используется повторно в любом компоненте, где он внедрён
>Время жизни *IHubContext* не зависит от запроса и не зависит от сервиса, в который он внедряется

|                           | `Hub`                                           | `IHubContext<ChatHub>`                          |
| ------------------------- | ----------------------------------------------- | ----------------------------------------------- |
| Местоположение            | Внутри SignalR pipeline                         | Вне хаба - контроллер, сервис, endpoint, фон    |
| Жизненный цикл            | *Transient* - создаётся на каждый вызов клиента | *Singleton* или *Scoped* - внедряется через DI  |
| Доступ к `Context`        | Есть `Context`, `Caller`, `ConnectionId`        | Нет `Context`, нет `Caller`, нет `ConnectionId` |
| Отправка сообщений        | Через `Clients` внутри хаба                     | Через `Clients` вне хаба                        |
| Реакция на вызовы клиента | Клиент вызывает методы хаба                     | Не реагирует на вызовы, только инициирует       |
| Инициатива                | Вызывается клиентом(реагирует)                  | Вызывается сервером(инициирует)                 |
| Привязка к соединению     | Есть `ConnectionId`, `UserIdentifier`           | Работает через группы или `User(...)`           |
| *Использование*           | Чат, обработка команд от клиента                | Уведомления, алерты, системные сообщения        |

--
#### Пример использования IHubContext
```csharp
public class HomeController : Controller
{
    private readonly IHubContext<NotificationHub> _hubContext;

    public HomeController(IHubContext<NotificationHub> hubContext)
    {
        _hubContext = hubContext;
    }
    
    public async Task<IActionResult> Index()
	{
	    await _hubContext.Clients.All.SendAsync("Notify", $"Home page loaded at: {DateTime.Now}");
	    return View();
	}
}
```

```csharp
public async Task NotifyUserAsync(string userName, string title, string message)
{
    await _hubContext.Clients.Group($"user:{userName}")
        .ReceiveMessage(title, message);
}
```

1. Клиент заходит на сайт и автоматически подключается к `/chat` SignalR. Вне зависимости от URL
2. Вызывается метод `ChatHub.Join` в котором клиент добавляется в группу по своему `ConnectionId`
3. Клиент взаимодействует с сайтом. Соединение остается активным
4. В какой-то момент, клиент вызывает метод контроллера, который предусматривает функцию уведомления
5. Это уведомление вызывается с помощью `NotificationService`, в котором определен метод для уведомления
6. Этот метод вне хаба использует `IHubContext` который получает `ChatHub` и через группу получает `ConnectionId` клиента
7. Используя данные из `ChatHub`, в контроллере выполняется метод `NotifyUserAsync` и отправляется сообщение клиенту из группы

```graph
[Клиент зашёл на сайт]
        ↓
[JS подключился к /chat → SignalR Hub]
        ↓
[Hub.Join → Groups.AddToGroupAsync("user:andrey")]
        ↓
[Клиент продолжает работу на сайте]
        ↓
[Контроллер → NotificationService → IHubContext]
        ↓
[Clients.Group("user:andrey").ReceiveMessage(...)]
        ↓
[Клиент получает уведомление через WebSocket]
```

|                       | Роль                                        |
| --------------------- | ------------------------------------------- |
| `ChatHub`             | Создаёт группы, реагирует на вызовы клиента |
| `ConnectionId`        | Привязка к конкретному соединению           |
| `Groups`              | Логическая абстракция для таргетирования    |
| `IHubContext`         | Позволяет отправлять сообщения вне хаба     |
| `NotificationService` | Централизует логику уведомлений             |
| `Контроллер`          | Инициирует уведомление по бизнес-событию    |


## Reference
----------------------------------------------------------------

- *IHubContext Interface, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.ihubcontext?view=aspnetcore-9.0
- *`IHubClients<T>` Interface, документация Microsoft - https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.signalr.ihubclients-1?view=aspnetcore-9.0
- *Send messages from outside a hub, документация Microsoft - https://learn.microsoft.com/en-us/aspnet/core/signalr/hubcontext?view=aspnetcore-9.0
- *IHubContext и отправка сообщений вне хаба, Metanit - https://metanit.com/sharp/signalr/1.7.php