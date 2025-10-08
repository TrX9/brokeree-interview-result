using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;

var builder = WebApplication.CreateBuilder(args);

// Улучшено: изменён с Scoped на Singleton для сохранения данных между запросами
// Scoped создавал новый экземпляр для каждого HTTP запроса, что приводило к потере данных
builder.Services.AddSingleton<IChatRepository, MemoryChatRepository>();

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerDocument();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(
        policy =>
        {
            policy.WithOrigins("http://localhost:4200")
                .AllowAnyMethod()
                .AllowAnyHeader()
                .AllowCredentials();
        });
});

var app = builder.Build();

// Улучшено: исправлен порядок middleware - CORS должен быть перед MapControllers
app.UseCors();
app.UseOpenApi().UseSwaggerUi();
app.UseHttpsRedirection();
app.MapControllers();

// Улучшено: настроен порт 5298 для соответствия с фронтендом
app.Run("http://localhost:5298");