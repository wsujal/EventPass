namespace TicketingApi;

/// <summary>
/// Generates short, human-readable, unique-enough codes for events and tickets.
///
/// Design:
///  - We only use characters that are hard to confuse when read aloud or typed
///    (no 0/O, 1/I).
///  - A ticket code embeds its event's code, so it's traceable back to the event
///    just by looking at it: e.g. "AB3XQK-9F2P-R".
///  - The last character is a simple checksum (sum of character codes, modulo the
///    alphabet size) so an obviously mistyped code can be caught before it ever
///    hits the database.
///  - Actual uniqueness is still guaranteed at the database level (unique index +
///    a regenerate-on-collision loop in Program.cs) — the checksum is just a cheap
///    sanity check, not a replacement for that.
/// </summary>
public static class TicketCodeGenerator
{
    private const string Alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I
    private static readonly Random Rng = new();

    public static string GenerateEventCode() => RandomString(6);

    public static string GenerateTicketCode(string eventCode)
    {
        var body = RandomString(4);
        var checksum = Checksum(eventCode + body);
        return $"{eventCode}-{body}-{checksum}";
    }

    private static string RandomString(int length)
    {
        var chars = new char[length];
        for (var i = 0; i < length; i++)
        {
            chars[i] = Alphabet[Rng.Next(Alphabet.Length)];
        }
        return new string(chars);
    }

    private static char Checksum(string input)
    {
        var sum = input.Sum(c => (int)c);
        return Alphabet[sum % Alphabet.Length];
    }
}
