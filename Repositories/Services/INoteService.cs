using NotesManager.Models;

namespace NotesManager.Services;

public interface INoteService
{
    Task<List<Note>> GetAllAsync();
    Task<Note?> GetByIdAsync(Guid id);
    Task<Note> CreateAsync(Note note);
    Task<bool> UpdateAsync(Guid id, Note note);
    Task<bool> DeleteAsync(Guid id);
    Task<bool> ChangeStatusAsync(Guid id, NoteStatus newStatus);
}