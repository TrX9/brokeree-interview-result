import {Injectable} from '@angular/core';
import {HttpClient} from '@angular/common/http';
import {Observable} from 'rxjs';
import {Chat} from '../models/chat.interface';
import {environment} from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  // Улучшено: использование environment для конфигурации API URL
  private apiUrl = `${environment.apiUrl}/chats`;

  constructor(private http: HttpClient) {
  }

  // Улучшено: убрал все искусственные задержки для повышения производительности
  // В реальном приложении такие задержки не нужны и ухудшают пользовательский опыт

  public getChat(id: number): Observable<Chat> {
    return this.http.get<Chat>(`${this.apiUrl}/${id}`);
  }

  public createChat(chat: Omit<Chat, 'id'>): Observable<number> {
    return this.http.post<number>(`${this.apiUrl}/create`, chat);
  }

  public searchChats(keyword: string): Observable<Chat[]> {
    return this.http.get<Chat[]>(`${this.apiUrl}/search`, {
      params: {keyword}
    });
  }

  public askQuestion(chatId: number, question: string): Observable<string> {
    return this.http.post(`${this.apiUrl}/${chatId}/ask`, question, {responseType: 'text'});
  }
}
