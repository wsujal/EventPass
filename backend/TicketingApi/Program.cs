using Microsoft.EntityFrameworkCore;
using TicketingApi;

var builder = WebApplication.CreateBuilder(args);

// ----- Services -----
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

var frontendBaseUrl = builder.Configuration["FrontendBaseUrl"]
    ?? "http://localhost:4200";

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins(frontendBaseUrl)
              .AllowAnyHeader()
              .AllowAnyMethod());
});

var app = builder.Build();
app.UseCors("AllowFrontend");

// Create the database/tables automatically if they don't exist yet.
// (No migrations needed for this project — good enough for a college demo.)
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// ===================== Events =====================

// Create a new event, and get back a ready-to-share registration link.
app.MapPost("/api/events", async (CreateEventRequest req, AppDbContext db) =>
{
    if (string.IsNullOrWhiteSpace(req.Name))
        return Results.BadRequest(new { message = "Event name is required." });

    string code;
    do
    {
        code = TicketCodeGenerator.GenerateEventCode();
    } while (await db.Events.AnyAsync(e => e.Code == code));

    var ev = new Event
    {
        Code = code,
        Name = req.Name,
        Description = req.Description,
        StartDate = req.StartDate,
        EndDate = req.EndDate,
        StartTime = req.StartTime,
        EndTime = req.EndTime,
        TimeZone = req.TimeZone,
        TicketPrice = req.TicketPrice,
        RequireApproval = req.RequireApproval,
        Capacity = req.Capacity,
    };

    db.Events.Add(ev);
    await db.SaveChangesAsync();

    return Results.Created($"/api/events/{ev.Code}", ToEventResponse(ev));
});

// List every event (used to populate the "Your events" list and the register dropdown).
app.MapGet("/api/events", async (AppDbContext db) =>
{
    var events = await db.Events.OrderByDescending(e => e.CreatedAt).ToListAsync();
    return Results.Ok(events.Select(ToEventResponse));
});

// Look up a single event by its short code.
app.MapGet("/api/events/{code}", async (string code, AppDbContext db) =>
{
    var ev = await db.Events.FirstOrDefaultAsync(e => e.Code == code);
    return ev is null ? Results.NotFound(new { message = "Event not found." }) : Results.Ok(ToEventResponse(ev));
});

// ===================== Registration / Tickets =====================

// Register an attendee for an event -> issues a ticket.
app.MapPost("/api/events/{code}/register", async (string code, RegisterTicketRequest req, AppDbContext db) =>
{
    var ev = await db.Events.FirstOrDefaultAsync(e => e.Code == code);
    if (ev is null)
        return Results.NotFound(new { message = "Event not found." });

    if (ev.RegisteredCount >= ev.Capacity)
        return Results.BadRequest(new { message = "This event is full." });

    if (string.IsNullOrWhiteSpace(req.AttendeeName) || string.IsNullOrWhiteSpace(req.Organization))
        return Results.BadRequest(new { message = "Name and organization are required." });

    string ticketCode;
    do
    {
        ticketCode = TicketCodeGenerator.GenerateTicketCode(ev.Code);
    } while (await db.Tickets.AnyAsync(t => t.TicketCode == ticketCode));

    var ticket = new Ticket
    {
        TicketCode = ticketCode,
        EventId = ev.Id,
        AttendeeName = req.AttendeeName,
        Age = req.Age,
        Organization = req.Organization,
        Status = ev.RequireApproval ? "Pending" : "Confirmed",
    };

    ev.RegisteredCount += 1;
    db.Tickets.Add(ticket);
    await db.SaveChangesAsync();

    return Results.Created($"/api/tickets/{ticket.TicketCode}", ToTicketResponse(ticket, ev));
});

// Look up a ticket by its code (this is what the ticket page loads).
app.MapGet("/api/tickets/{ticketCode}", async (string ticketCode, AppDbContext db) =>
{
    var ticket = await db.Tickets.Include(t => t.Event).FirstOrDefaultAsync(t => t.TicketCode == ticketCode);
    return ticket is null || ticket.Event is null
        ? Results.NotFound(new { message = "Ticket not found." })
        : Results.Ok(ToTicketResponse(ticket, ticket.Event));
});

app.Run();

// ===================== Mapping helpers =====================

EventResponse ToEventResponse(Event e) => new(
    e.Code, e.Name, e.Description, e.StartDate, e.EndDate, e.StartTime, e.EndTime,
    e.TimeZone, e.TicketPrice, e.RequireApproval, e.Capacity, e.RegisteredCount,
    $"{frontendBaseUrl}/register/{e.Code}");

TicketResponse ToTicketResponse(Ticket t, Event e) => new(
    t.TicketCode, t.AttendeeName, t.Age, t.Organization, t.Status, t.RegisteredAt, ToEventResponse(e));
