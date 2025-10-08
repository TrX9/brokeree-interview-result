import {BehaviorSubject, map, takeUntil, Subject, finalize} from "rxjs";
import {Chat} from "./models/chat.interface";
import {ChatService} from "./services/chat.service";
import {Injectable, OnDestroy} from "@angular/core";
import {Router} from "@angular/router";

@Injectable({
  providedIn: 'root'
})
export class AppState implements OnDestroy {
  // Улучшено: добавлен Subject для управления подписками и предотвращения утечек памяти
  private destroy$ = new Subject<void>();
  constructor(
    private chatService: ChatService,
    private router: Router,
  ) {
  }

  public loading$ = new BehaviorSubject<boolean>(false);
  public askingQuestion$ = new BehaviorSubject<boolean>(false);
  public error$ = new BehaviorSubject<string | null>(null);
  public currentChat$ = new BehaviorSubject<Chat | null>(null);
  public chats$ = new BehaviorSubject<Chat[]>([]);

  public get getCurrentChat(): Chat | null {
    return this.currentChat$.value;
  }

  public currentConversation$ = new BehaviorSubject<any[]>([]);

  public updateConversation(chat: Chat) {
    const conversation = Object.entries(chat.conversation || {}).map(([q, a]) => ({question: q, answer: a}));
    this.currentConversation$.next(conversation);
  }

  public hasConversation$ = this.currentConversation$.pipe(map(conversation => conversation.length > 0));

  public initApp(): void {
    this.searchChats();
  }

  public searchChats(keyword?: string): void {
    this.error$.next(null);
    this.loading$.next(true);
    
    // Улучшено: добавлен takeUntil для автоматической отписки и предотвращения утечек памяти
    this.chatService.searchChats(keyword || '').pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.loading$.next(false);
      })
    ).subscribe({
      next: (chats) => {
        this.chats$.next(chats);
      },
      error: (error) => {
        this.error$.next(error.message || 'Search failed');
      }
    });
  }

  public initChat(id: number): void {
    this.currentChat$.next(null);
    this.loading$.next(true);
    
    // Улучшено: добавлен takeUntil для управления подписками
    this.chatService.getChat(id).pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.loading$.next(false);
      })
    ).subscribe({
      next: (chat) => {
        this.currentChat$.next(chat);
        this.updateConversation(chat);
      },
      error: (error) => {
        this.error$.next(error.message || 'Failed to load chat');
      }
    });
  }

  public askQuestion(id: number, question: string): void {
    this.error$.next(null);
    this.askingQuestion$.next(true);
    
    // Улучшено: добавлен takeUntil для управления подписками и finalize для состояния
    this.chatService.askQuestion(id, question).pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.askingQuestion$.next(false); // Всегда сбрасываем состояние загрузки
      })
    ).subscribe({
      next: (answer: string) => {
        const currentChat = this.currentChat$.value;
        if (!currentChat) {
          this.error$.next('No active chat found');
          return;
        }

        // Улучшено: обновляем чат с новым ответом
        const withAnswer = {
          ...currentChat,
          conversation: {
            ...currentChat.conversation,
            [question]: answer
          }
        };

        this.currentChat$.next(withAnswer as Chat);
        this.updateConversation(withAnswer as Chat);
      },
      error: (error) => {
        this.error$.next(error.message || 'Failed to get answer');
      }
    });
  }

  public createChat(user: string): void {
    const userName = user.trim();
    if (!userName) {
      this.error$.next('Please enter a username');
      return;
    }

    const newChat = {
      user: userName,
      conversation: {}
    };

    this.loading$.next(true);
    
    // Улучшено: добавлен takeUntil для управления подписками
    this.chatService.createChat(newChat).pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.loading$.next(false);
      })
    ).subscribe({
      next: (chatId) => {
        this.router.navigate(['/chat', chatId]);
      },
      error: (error) => {
        this.error$.next(error.message || 'Failed to create chat');
      }
    });
  }

  // Улучшено: добавлен ngOnDestroy для очистки ресурсов и предотвращения утечек памяти
  public ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
