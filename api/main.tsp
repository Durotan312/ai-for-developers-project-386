import "@typespec/http";
import "@typespec/openapi";
import "@typespec/openapi3";

using TypeSpec.Http;
using TypeSpec.OpenAPI;

@service(#{ title: "Запись на звонок" })
@info(#{ version: "1.0.0" })
namespace CallCalendar;

@doc("Тип встречи: вид звонка, который предлагает владелец.")
model EventType {
  @doc("Идентификатор, который задаёт владелец.")
  @pattern("^[a-z0-9-]{3,40}$")
  id: string;

  @minLength(1)
  @maxLength(100)
  title: string;

  @maxLength(500)
  description: string;

  @doc("Длительность в минутах: от 15 до 240, кратна 15.")
  @minValue(15)
  @maxValue(240)
  durationMinutes: int32;
}

@doc("Слот: интервал времени, на который гость может записаться. Время в UTC.")
model Slot {
  startAt: utcDateTime;
  endAt: utcDateTime;
}

@doc("Машинный код ошибки.")
enum ErrorCode {
  validation_error,
  event_type_exists,
  event_type_not_found,
}

@doc("Единый формат ошибки API.")
model ApiError {
  code: ErrorCode;

  @doc("Текст для человека на русском.")
  message: string;

  @doc("Ошибки по полям запроса: имя поля и текст ошибки.")
  fields?: Record<string>;
}

@error
@doc("Данные запроса не прошли проверку.")
model ValidationFailed {
  @statusCode statusCode: 400;
  @body body: ApiError;
}

@error
@doc("Тип встречи с таким идентификатором уже есть.")
model EventTypeExists {
  @statusCode statusCode: 409;
  @body body: ApiError;
}

@error
@doc("Типа встречи с таким идентификатором нет.")
model EventTypeNotFound {
  @statusCode statusCode: 404;
  @body body: ApiError;
}

@route("/api/event-types")
@tag("Типы встреч")
interface EventTypes {
  @doc("Список типов встреч.")
  @operationId("listEventTypes")
  @get
  list(): EventType[];

  @doc("Владелец создаёт тип встречи.")
  @operationId("createEventType")
  @post
  create(@body body: EventType): {
    @statusCode statusCode: 201;
    @body body: EventType;
  } | ValidationFailed | EventTypeExists;

  @doc("Один тип встречи.")
  @operationId("getEventType")
  @get
  @route("{id}")
  read(@path id: string): EventType | EventTypeNotFound;

  @doc("Свободные слоты типа встречи в окне записи, по возрастанию времени начала.")
  @operationId("listSlots")
  @get
  @route("{id}/slots")
  slots(@path id: string): Slot[] | EventTypeNotFound;
}
