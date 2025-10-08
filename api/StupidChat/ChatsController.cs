using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using System.Threading;
using System.IO;

[ApiController]
[Route("api/[controller]")]
public class ChatsController : ControllerBase
{
    private readonly IChatRepository _repository;

    // Улучшено: заменён обычный int на Interlocked для потокобезопасности
    // Это критично при одновременном создании чатов несколькими пользователями
    private static int _counter = 1;

    public ChatsController(IChatRepository repository)
    {
        _repository = repository;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Chat>> Get(int id)
    {
        // Улучшено: добавлена валидация и обработка ошибок
        if (id <= 0)
        {
            return BadRequest("Invalid chat ID");
        }

        try
        {
            var chat = await _repository.GetByIdAsync(id);
            if (chat == null)
            {
                return NotFound($"Chat with ID {id} not found");
            }
            return Ok(chat);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Internal server error");
        }
    }

    [HttpPost("create")]
    public async Task<ActionResult<int>> Create([FromBody] Chat chat)
    {
        // Улучшено: добавлена валидация и обработка ошибок
        if (chat == null || string.IsNullOrWhiteSpace(chat.User))
        {
            return BadRequest("Invalid chat data");
        }

        try
        {
            // Interlocked.Increment потокобезопасен и быстрее обычного инкремента
            chat.Id = Interlocked.Increment(ref _counter);
            
            await _repository.AddAsync(chat);
            
            return Ok(chat.Id);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Failed to create chat");
        }
    }

    [HttpGet("search")]
    public async Task<ActionResult<List<Chat>>> Search(string keyword)
    {
        try
        {
            var result = await _repository.SearchAsync(keyword);
            return Ok(result);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Search failed");
        }
    }
    
    [HttpPost("{id}/ask")]
    public async Task<ActionResult<string>> AskQuestion(int id)
    {
        // Улучшено: добавлена валидация и обработка ошибок
        if (id <= 0)
        {
            return BadRequest("Invalid chat ID");
        }

        // Улучшено: чтение plain text из request body вместо JSON
        string question;
        using (var reader = new StreamReader(Request.Body))
        {
            question = await reader.ReadToEndAsync();
        }

        if (string.IsNullOrWhiteSpace(question))
        {
            return BadRequest("Question cannot be empty");
        }

        try
        {
            var chat = await _repository.GetByIdAsync(id);
            
            if (chat == null)
            {
                return NotFound("Chat not found");
            }
            
            chat.Conversation[question] = "I don't know";
            
            return Ok(chat.Conversation[question]);
        }
        catch (Exception ex)
        {
            return StatusCode(500, "Failed to process question");
        }
    }
}