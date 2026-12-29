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
}
