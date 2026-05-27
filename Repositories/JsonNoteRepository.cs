using System.Text.Json;
using System.Text.Json.Serialization;
using NotesManager.Models;

namespace NotesManager.Repositories;

public class JsonNoteRepository : INoteRepository
{
    private readonly string _filePath;
    private readonly JsonSerializerOptions _options = new()
    {
        WriteIndented = true,
        Converters = { new JsonStringEnumConverter() }
    };

    public JsonNoteRepository(string filePath)
    {
        _filePath = filePath;
    }

    public async Task<List<Note>> GetAllAsync()
    {
        if (!File.Exists(_filePath))
            return new List<Note>();
        var json = await File.ReadAllTextAsync(_filePath);
        if (string.IsNullOrWhiteSpace(json))
            return new List<Note>();
        return JsonSerializer.Deserialize<List<Note>>(json, _options) ?? new List<Note>();
    }

    public async Task<Note?> GetByIdAsync(Guid id)
    {
        var notes = await GetAllAsync();
        return notes.FirstOrDefault(n => n.Id == id);
    }

    public async Task AddAsync(Note note)
    {
        var notes = await GetAllAsync();
        notes.Add(note);
        await SaveAllAsync(notes);
    }

    public async Task UpdateAsync(Note note)
    {
        var notes = await GetAllAsync();
        var index = notes.FindIndex(n => n.Id == note.Id);
        if (index >= 0)
        {
            notes[index] = note;
            await SaveAllAsync(notes);
        }
    }

    public async Task DeleteAsync(Guid id)
    {
        var notes = await GetAllAsync();
        notes.RemoveAll(n => n.Id == id);
        await SaveAllAsync(notes);
    }

    private async Task SaveAllAsync(List<Note> notes)
    {
        var directory = Path.GetDirectoryName(_filePath);
        if (!string.IsNullOrEmpty(directory))
            Directory.CreateDirectory(directory);
        var json = JsonSerializer.Serialize(notes, _options);
        await File.WriteAllTextAsync(_filePath, json);
    }
}