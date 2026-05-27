using NotesManager.Repositories;
using NotesManager.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Путь к файлу с заметками (будет в папке Data внутри каталога сборки)
var dataPath = Path.Combine(AppContext.BaseDirectory, "Data", "notes.json");
builder.Services.AddSingleton<INoteRepository>(new JsonNoteRepository(dataPath));
builder.Services.AddScoped<INoteService, NoteService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

//app.UseHttpsRedirection();

// Раздача статических файлов (для веб-интерфейса)
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapControllers();

app.Run();