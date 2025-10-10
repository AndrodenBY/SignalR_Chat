
4 Oct 2025 / 21:31

Status: #finished

Tags: [[CSHARP TRAINEE]], [[SignalR Topics - Presentation]]

> [!Definition] 
> *WebSockets* - протокол для передачи сообщений в реальном времени на основе *Full-Duplex*  *TCP*-соединения
> - Физически использует *транспортный уровень(TCP)*
> - Работает на *сеансовом* и *прикладном уровнях*

>[!Note]
>*Socket* - абстрация ОС, которая позволяет процессам общаться между собой
>- Созданный сокет привязывается к IP-адресу и порту
>- Клиент подключается к своему сокету
>- После подключения к сокету можно отправлять и получать данные
>
>Сокеты можно представить как endpoint'ы внутри соединения
>![Socket](https://www.scaler.com/topics/images/what-are-linux-sockets.webp)

---
#### Как работает WebSocket 

> [!Note]
> Соединение *WebSocket* начинается с обычного *HTTP-соединения* которое меняется на *WebSocket-соединение*
> - *Handshake* - инициализация соединения. Обе стороны согласовывают параметры взаимодействия перед началом полноценного обмена данными

1. *Начало соединения* - клиент отправляет *HTTP-запрос* с заголовком `Upgrade` для перехода на протокол *WebSocket*
```http
GET /chat HTTP/1.1
Host: example.com
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==
Sec-WebSocket-Version: 13
```
2. *Handshake* - сервер подтверждает переход, отправляя код `101 Switching Protocols`
```http
HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBiTxaQ9kYGzzhZRbK+xOo=
```
3. *Переход с протокола HTTP на WebSocket* - соединение в это время не прерывается
4. *Full-Duplex Communication* - сервер и клиент могут отправлять сообщения не используя запросы
5. *Data Frames* - сообщения разбиваются на *frames* и отправляются по соединению
6. *Low Overhead* - никаких повторяющихся *HTTP-Headers* в каждом запросе, передается только информация из сообщения
7. *Keep-Alive* - соединение активно пока одна из сторон его не закроет
8. *Close Handshake* - одна из сторон отправляет *close-frame*, другая ей отвечает и *TCP-соединение* закрывается

>[!Warning]
>- *WebSocket* не может просто так открыть *TCP-соединение*, браузеры и прокси работают через *HTTP*
>- *Handshake* позволяет обойти ограничения *HTTP*, сохранив совместимость с инфраструктурой
>- Без *TLS handshake* - данные по *WebSockets* передаются без шифрования, как в *HTTP*

>[!Note]
>Каждый сокет можно идетифицировать по пяти параметрам:
>- *Тип протокола(TCP/UDP)*
>- *Локальный порт* - порт, на котором сокет слушает или отправляет
>- *Локальный IP Address* - адрес машины, на котором открыт сокет
>- *Удаленный порт(необязательно для UPD)* - порт на удаленной стороне
>- *Удаленный IP Address(необязательно для UPD)* - адрес удаленного устройства
>
>Сокет выглядит как IP:Port - 192.168.1.10:443

---
#### WebSockets VS HTTP/1.1
**Состояние запроса**
- *HTTP/1.1* - не каждый запрос это новый контекст, сервер не хранит состояние клиента
- *WebSockets* - сервер помнит состояние клиента, а именно его соединение и отправляет данные соответствующе

**Данные**
- *HTTP/1.1* - каждый запрос содержит в себе заголовки, которые определяют что за тип сообщения каким образом оно должно быть обработано. Плюс тело запроса, в котором передаются конкретные данные
- *WebSockets* - передается чистый payload сообщения, никаких заголовков и никакого overhead

**Соединение**
- *HTTP/1.1* - одностороннее соединение, инициируемое клиентом. При отправке запроса создается HTTP-соединение, при отправке ответа на запрос, HTTP-соединение закрывается
- *WebSockets* - двусторонне соединение, данные могут отправляться в контексте одного соединения как сервером клиенту, так и клиентом серверу. Соединение живет пока одна из сторон его не прекратит

**Real-Time**
- *HTTP/1.1* - нет возможности полноценного Real-Time
- *WebSockets* - полноценный Real-Time на основе разделяемого соединения

---
#### Отличия WebSockets / SSE / HTTP / gRPC
>[!Definition]
>*Server Sent Events* - протокол поверх HTTP, позволяющий отправлять данные клиенту в реальном времени через одностороннее HTTP-соединение(persistent connection)
>- Сервер сам инициирует отправку данных клиенту, не ожидая запроса от клиента
> 
>*Мультиплексия* - несколько потоков данных идут по одному соединению одновременно

|                          | SSE                              | WebSockets                       |
| ------------------------ | -------------------------------- | -------------------------------- |
| *Тип коммуникации*       | Simplex(Сервер -> Клиент)        | Full-Duplex                      |
| *Real-time*              | Односторонний push               | <font color="#00b050">YES</font> |
| *Формат передачи*        | Текст(Event Stream)              | Бинарный/Текст                   |
| *Управление соединением* | Постоянное                       | Постоянное                       |
| *Поддержка браузерами*   | Полная                           | Полная                           |
| *TSL/SSL*                | <font color="#00b050">YES</font> | <font color="#00b050">YES</font> |
| *Транспортный протокол*  | HTTP/1.1                         | HTTP/2                           |
| *Применение*             | Уведомления, стриминг            | Чаты, игры, live UI              |

|                          | HTTP/1.1                         | gRPC(HTTP/2)                                       |
| ------------------------ | -------------------------------- | -------------------------------------------------- |
| *Тип коммуникации*       | Half-Duplex(Клиент -> Сервер)    | Full-Duplex                                        |
| *Real-time*              | <font color="#ff0000">NO</font>  | <font color="#00b050">YES</font>(не для браузеров) |
| *Формат передачи*        | Текст(HTTP)                      | Бинарный(Protobuf)                                 |
| *Управление соединением* | Одноразовое                      | Мультиплексируемое                                 |
| *Поддержка браузерами*   | Полная                           | Только через gRPC-Web                              |
| *TSL/SSL*                | <font color="#00b050">YES</font> | <font color="#00b050">YES</font>                   |
| *Транспортный протокол*  | HTTP/1.1                         | HTTP/2, либо прямой TCP                            |
| *Применение*             | REST API                         | Backend-To-Backend, microservices                  |

| Протокол        | Мультиплексирование                  | Уровень реализации        |
| --------------- | ------------------------------------ | ------------------------- |
| *HTTP/1.1*      | <font color="#ff0000">NO</font>      | Один запрос — один поток  |
| *SSE*           | <font color="#ff0000">NO</font>      | Один поток событий        |
| *WebSockets*    | <font color="#ffc000">Patrial</font> | Только вручную, в payload |
| *gRPC (HTTP/2)* | <font color="#00b050">YES</font>     | Встроено в транспорт      |

---
#### Message Ordering, Reconnection, Lifetime, Fallback
>[!Definition]
>- *Message ordering* - сообщения приходят в том порядке, в котором были отправлены
>- *Client reconnection* - если соединение прервалось, будет ли клиент автоматически переподключаться
>- *Connection lifetime* - сколько живёт соединение: одноразовое, долгое, постоянное
>- *Transport fallback* - можно ли переключиться на другой способ передачи, если основной не работает

|              | Message Ordering                       | Reconnection                     | Lifetime                     | Fallback                                                            |
| ------------ | -------------------------------------- | -------------------------------- | ---------------------------- | ------------------------------------------------------------------- |
| *HTTP/1.1*   | Один запрос - один ответ               | <font color="#ff0000">NO</font>  | Время выполнения запроса     | <font color="#00b050">Можно переключиться на другой протокол</font> |
| *HTTP/2*     | Мультиплексированные потоки            | <font color="#ff0000">NO</font>  | Управляется клиентом         | <font color="#00b050">Можно откатиться на HTTP/1.1</font>           |
| *WebSockets* | Да, в рамках одного соединения         | <font color="#ff0000">NO</font>  | Пока не закроется соединение | <font color="#ff0000">NO</font>                                     |
| *SSE*        | Сервер отправляет сообщения по порядку | <font color="#00b050">YES</font> | Пока слушает клиент          | <font color="#00b050">Можно откатиться на polling</font>            |


## Reference
----------------------------------------------------------------
- *99% of developers doesn't get Sockets - https://www.youtube.com/watch?v=D26sUZ6DHNQ&t=460s
- *What is WebSockets - https://www.youtube.com/watch?v=ub7RVLSn3mc
- *WebSockets VS HTTP/1.1, GeeksForGeeks - https://www.geeksforgeeks.org/web-tech/what-is-web-socket-and-how-it-is-different-from-the-http/
- *Differences between WebSockets and HTTP, GeeksForGeeks - https://www.geeksforgeeks.org/web-tech/what-is-web-socket-and-how-it-is-different-from-the-http/
- *WebSockets API in JS - https://ably.com/topic/websockets
- *Types of multiplexing, GeeksForGeeks - https://www.geeksforgeeks.org/computer-networks/types-of-multiplexing-in-data-communications/
- *SSE vs WebSockets - https://www.youtube.com/watch?v=X_DdIXrmWOo
- *SSE vs WebSockets, StackOverFlow - https://stackoverflow.com/questions/5195452/websockets-vs-server-sent-events-eventsource