using NotesManager.Models;
using NotesManager.Repositories;

namespace NotesManager.Services;

public class NoteService : INoteService
{
    private readonly INoteRepository _repository;

    public NoteService(INoteRepository repository)
    {
        _repository = repository;
    }

    public Task<List<Note>> GetAllAsync() => _repository.GetAllAsync();

    public Task<Note?> GetByIdAsync(Guid id) => _repository.GetByIdAsync(id);

    public async Task<Note> CreateAsync(Note note)
    {
        if (string.IsNullOrWhiteSpace(note.Title))
            throw new ArgumentException("Заголовок заметки обязателен.");
        if (string.IsNullOrWhiteSpace(note.Content))
            throw new ArgumentException("Содержимое заметки не может быть пустым.");
        await _repository.AddAsync(note);
        return note;
    }

    public async Task<bool> UpdateAsync(Guid id, Note note)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return false;
        note.Id = id;
        await _repository.UpdateAsync(note);
        return true;
    }

    public async Task<bool> DeleteAsync(Guid id)
    {
        var existing = await _repository.GetByIdAsync(id);
        if (existing is null) return false;
        await _repository.DeleteAsync(id);
        return true;
    }

    public async Task<bool> ChangeStatusAsync(Guid id, NoteStatus newStatus)
    {
        var note = await _repository.GetByIdAsync(id);
        if (note is null) return false;
        note.ChangeStatus(newStatus);
        await _repository.UpdateAsync(note);
        return true;
    }
}