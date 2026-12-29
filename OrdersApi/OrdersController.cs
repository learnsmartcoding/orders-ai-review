using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.Sqlite;

namespace OrdersApi;

[ApiController]
[Route("orders")]
public class OrdersController(IConfiguration config) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id, CancellationToken ct)
    {
        await using var db = new SqliteConnection(config.GetConnectionString("Orders"));
        await db.OpenAsync(ct);

        await using var cmd = db.CreateCommand();
        cmd.CommandText = "SELECT total FROM orders WHERE id = $id";
        cmd.Parameters.AddWithValue("$id", id);

        var total = await cmd.ExecuteScalarAsync(ct);
        return total is null ? NotFound() : Ok(new { id, total });
    }

    
     [HttpGet("search")]
    public IActionResult Search(string email)
    {
        Console.WriteLine($"Searching orders for {email}");

        using var db = new SqliteConnection(config.GetConnectionString("Orders"));
        db.Open();

        using var cmd = db.CreateCommand();
        cmd.CommandText = $"SELECT COUNT(*) FROM orders WHERE email = '{email}'";

        var count = cmd.ExecuteScalarAsync().Result;
        return Ok(new { count });
    }
}
