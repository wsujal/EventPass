namespace TicketingApi;

// ===================== Database entities =====================

public class Event
{
    public int Id { get; set; }

    // Short, unique, URL-safe code — this is what the registration link is built from.
    public string Code { get; set; } = string.Empty;

    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }

    public DateOnly StartDate { get; set; }
    public DateOnly EndDate { get; set; }
    public string StartTime { get; set; } = string.Empty; // "HH:mm"
    public string EndTime { get; set; } = string.Empty;
    public string TimeZone { get; set; } = "GMT+0:00";     // e.g. "GMT+5:30"

    public decimal TicketPrice { get; set; }
    public bool RequireApproval { get; set; }
    public int Capacity { get; set; }
    public int RegisteredCount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Ticket> Tickets { get; set; } = new();
}

public class Ticket
{
    public int Id { get; set; }

    // Unique ticket code — see TicketCodeGenerator for how this is built.
    public string TicketCode { get; set; } = string.Empty;

    public int EventId { get; set; }
    public Event? Event { get; set; }

    public string AttendeeName { get; set; } = string.Empty;
    public int Age { get; set; }
    public string Organization { get; set; } = string.Empty; // Club / Institution / Company

    public string Status { get; set; } = "Confirmed"; // "Pending" when the event requires approval

    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;
}

// ===================== Request DTOs =====================

public record CreateEventRequest(
    string Name,
    string? Description,
    DateOnly StartDate,
    DateOnly EndDate,
    string StartTime,
    string EndTime,
    string TimeZone,
    decimal TicketPrice,
    bool RequireApproval,
    int Capacity);

public record RegisterTicketRequest(
    string AttendeeName,
    int Age,
    string Organization);

// ===================== Response DTOs =====================
// We map entities to these before returning them, so the JSON sent to the
// frontend is exactly what it needs (and we avoid Event <-> Ticket cycles).

public record EventResponse(
    string Code,
    string Name,
    string? Description,
    DateOnly StartDate,
    DateOnly EndDate,
    string StartTime,
    string EndTime,
    string TimeZone,
    decimal TicketPrice,
    bool RequireApproval,
    int Capacity,
    int RegisteredCount,
    string RegistrationLink);

public record TicketResponse(
    string TicketCode,
    string AttendeeName,
    int Age,
    string Organization,
    string Status,
    DateTime RegisteredAt,
    EventResponse Event);
