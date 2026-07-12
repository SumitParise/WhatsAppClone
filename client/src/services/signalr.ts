import { HubConnection, HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { store } from '../redux/store';
import { addMessage, setTyping, setPresence } from '../redux/slices/chatSlice';

const BASE_HUB_URL = import.meta.env.VITE_HUB_URL ?? 'http://localhost:5000/hubs';

class SignalRService {
  private presenceConnection: HubConnection | null = null;
  private chatConnection: HubConnection | null = null;

  public connect(token: string) {
    if (this.presenceConnection || this.chatConnection) {
      return;
    }

    this.presenceConnection = new HubConnectionBuilder()
      .withUrl(`${BASE_HUB_URL}/presence`, {
        accessTokenFactory: () => token,
      })
      .configureLogging(LogLevel.Warning)
      .withAutomaticReconnect()
      .build();

    this.chatConnection = new HubConnectionBuilder()
      .withUrl(`${BASE_HUB_URL}/chat`, {
        accessTokenFactory: () => token,
      })
      .configureLogging(LogLevel.Warning)
      .withAutomaticReconnect()
      .build();

    this.presenceConnection.on('UserPresenceChanged', (userId: string, status: string, lastSeen?: string) => {
      store.dispatch(setPresence({ userId, status, lastSeen }));
    });

    this.chatConnection.on('ReceiveMessage', (_chatId: string, message: any) => {
      store.dispatch(addMessage(message));
    });

    this.chatConnection.on('UserTyping', (chatId: string, userId: string, isTyping: boolean) => {
      store.dispatch(setTyping({ chatId, userId, isTyping }));
    });

    this.presenceConnection.start().catch((err) => console.error('Presence connection error: ', err));
    this.chatConnection.start().catch((err) => console.error('Chat connection error: ', err));
  }

  public joinChat(chatId: string) {
    if (this.chatConnection && this.chatConnection.state === 'Connected') {
      this.chatConnection.invoke('JoinChat', chatId).catch((err) => console.error('JoinChat error: ', err));
    }
  }

  public leaveChat(chatId: string) {
    if (this.chatConnection && this.chatConnection.state === 'Connected') {
      this.chatConnection.invoke('LeaveChat', chatId).catch((err) => console.error('LeaveChat error: ', err));
    }
  }

  public sendTyping(chatId: string, isTyping: boolean) {
    if (this.chatConnection && this.chatConnection.state === 'Connected') {
      this.chatConnection.invoke('SendTypingIndicator', chatId, isTyping).catch((err) => console.error('SendTyping error: ', err));
    }
  }

  public disconnect() {
    if (this.presenceConnection) {
      this.presenceConnection.stop();
      this.presenceConnection = null;
    }
    if (this.chatConnection) {
      this.chatConnection.stop();
      this.chatConnection = null;
    }
  }
}

export const signalRService = new SignalRService();
export default signalRService;
