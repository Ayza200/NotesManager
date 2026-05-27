namespace NotesManager.Models;

public class Note
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Title { get; set; } = string.Empty;
    public string Content { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.Now;
    public NoteStatus Status { get; private set; } = NoteStatus.New;
    public string Priority { get; set; } = "Normal"; // Low, Normal, High

    // Метод изменения статуса
    public void ChangeStatus(NoteStatus newStatus)
    {
        Status = newStatus;
    }
}