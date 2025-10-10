
9 Oct 2025 / 00:27

Status: #started

Tags: [[SignalR Topics - Presentation]]

---
#### Connection ID / User Identifier / Clients
>[!Definition]
>*Connection ID(`Context.ConnectionId`)* - уникальный идентификатор каждого подключения к хабу
>*User Identifier(`Context.UserIdentifier`)* - логический пользователь, а не соединение

|                             | Connection ID                  | User Identifier                                   |
| --------------------------- | ------------------------------ | ------------------------------------------------- |
| *Уровень*                   | Физическое соединение          | Логический пользователь                           |
| *Количество*                | Один на соединение             | Один на пользователя, может быть много соединений |
| *Где используется*          | `Clients.Client(connectionId)` | `Clients.User(userId)`                            |
| *Сценарии*                  | Ответ на запрос, ping          | Личные сообщения, уведомления                     |
| *Привязка к аутентификации* | Нет                            | Да (через `IUserIdProvider`)                      |
- `Clients.Client()` - calls a method on a specific connected client
- `Clients.User()` - calls a method on all connections associated with a specific user
- `Clients.Group()` - calls a method on all connections in the specified group

>[!Note]
>Если *User Identifier* это способ обратиться к определенному пользователю на всех его соединениях, то *Connection ID* это просто соединение и через него мы обращаемся ко всем присоединенным пользователям

>[!Note]
>Каждое подключение к хабу имеет собственный *Connection ID* и один пользователь может иметь несколько *Connection ID*(например, если он подключен с разных вкладок)
>- *Connection ID* используется для добавления соединения в группу, отправки сообщения конкретному соединению или для кеширования данных этого соединения
>
>*Clients* - маршрутизатор сообщений
>- Через *Clients* можно обратиться к определенному соединению(`Clients.Client(connectionId)`) или всем соединениям определенного пользователя(`Clients.User(userId)`) или всем в группе и т.д. 

---
#### Groups 
>[!Note]
>*Group* это абстракция которая не привязана ни к *Connection ID*, ни к *User Identifier*
>Работает на уровне *Connection ID*, поэтому не получиться сделать отдельную группу отправляющую сообщения на разным *пользователям*, но можно на разные *соединения*
>- *Groups* работают с *Connection ID* - позволяет отправлять сообщения пользователям вне зависимости от их *Connection ID*
>- *Groups* не пересекаются с *User Identifier* - один пользователь может быть в нескольких группах одновременно
>- *Groups* не хранятся в памяти сервера - они управляются SignalR внутри транспорта
>- При выходе из подключения, его *Connection ID* исключается из всех групп

|                                | Метод                                           | Что делает                        |
| ------------------------------ | ----------------------------------------------- | --------------------------------- |
| *Добавить в группу*            | `AddToGroupAsync(connectionId, groupName)`      | Привязывает соединение к группе   |
| *Удалить из группы*            | `RemoveFromGroupAsync(connectionId, groupName)` | Удаляет соединение из группы      |
| *Отправить в группу*           | `Clients.Group(groupName).SendAsync(...)`       | Отправляет всем участникам группы |
| *Отправить всем, кроме группы* | `Clients.AllExcept(groupName)`                  | Исключает группу из рассылки      |


## Reference
----------------------------------------------------------------
- *ClaimsPrincipal, Metanit - https://metanit.com/sharp/aspnet5/30.10.php
- *Difference between UserIdentifier, ConnectionId and etc, StackOverFlow - https://stackoverflow.com/questions/64045420/difference-between-useridentifier-connectionid-and-groups-in-signalr-core
- *Manage users and groups in SignalR, документация Microsoft - https://learn.microsoft.com/en-us/aspnet/core/signalr/groups?view=aspnetcore-8.0