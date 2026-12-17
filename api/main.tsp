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

@route("/api/event-types")
@tag("Типы встреч")
interface EventTypes {
  @doc("Список типов встреч.")
  @operationId("listEventTypes")
  @get
  list(): EventType[];
}
