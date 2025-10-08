using System.Collections.Generic;

public class Chat
{
    public int Id { get; set; }
    public string User { get; set; }
    // Улучшено: инициализация Dictionary для предотвращения NullReferenceException
    // Это повышает стабильность приложения при работе с новыми чатами
    public Dictionary<string, string> Conversation { get; set; } = new Dictionary<string, string>();
}