using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

public class MemoryChatRepository : IChatRepository
{
    private List<Chat> _chats = new();

    public Task<Chat> GetByIdAsync(int id)
    {
        // Улучшено: убрал async/await для синхронной операции, что ускоряет выполнение
        var chat = _chats.FirstOrDefault(c => c.Id == id);
        return Task.FromResult(chat);
    }

    public Task AddAsync(Chat chat)
    {
        // Улучшено: убрал async/await для синхронной операции
        _chats.Add(chat);
        return Task.CompletedTask;
    }

    public Task<List<Chat>> SearchAsync(string keyword)
    {
        // Улучшено: добавлена проверка на null/empty для избежания лишних вычислений
        if (string.IsNullOrWhiteSpace(keyword))
        {
            return Task.FromResult(_chats.ToList());
        }

        var result = _chats
            .Where(c => c.User.Contains(keyword) ||
                        c.Conversation.Any(x => x.Key.Contains(keyword) || 
                                                x.Value.Contains(keyword)))
            .ToList();
        
        return Task.FromResult(result);
    }
}