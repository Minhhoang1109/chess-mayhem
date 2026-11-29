import { Peer, DataConnection } from 'peerjs';
import type { NetworkMessage } from '../types/gameMode';

class NetworkManager {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  public onMessageCallback: ((msg: NetworkMessage) => void) | null = null;
  public onConnectedCallback: ((isHost: boolean) => void) | null = null;
  public onDisconnectedCallback: (() => void) | null = null;
  public currentRoomId: string | null = null;
  public isHost: boolean = false;

  // Khởi tạo và tạo phòng
  createRoom(
    roomCode: string,
    onReady: (roomCode: string) => void,
    onError: (err: any) => void
  ) {
    this.cleanup();
    this.isHost = true;
    this.currentRoomId = roomCode;
    const peerId = `mayhem-room-${roomCode.toLowerCase()}`;

    try {
      this.peer = new Peer(peerId);

      this.peer.on('open', () => {
        onReady(roomCode);
      });

      this.peer.on('connection', (connection) => {
        this.conn = connection;
        this.setupConnection();
        if (this.onConnectedCallback) {
          this.onConnectedCallback(true);
        }
      });

      this.peer.on('error', (err) => {
        onError(err);
      });
    } catch (e) {
      onError(e);
    }
  }

  // Tham gia phòng bằng mã phòng
  joinRoom(
    roomCode: string,
    onSuccess: () => void,
    onError: (err: any) => void
  ) {
    this.cleanup();
    this.isHost = false;
    this.currentRoomId = roomCode;
    const targetPeerId = `mayhem-room-${roomCode.toLowerCase()}`;

    try {
      this.peer = new Peer();

      this.peer.on('open', () => {
        if (!this.peer) return;
        const connection = this.peer.connect(targetPeerId);
        this.conn = connection;

        connection.on('open', () => {
          this.setupConnection();
          onSuccess();
          if (this.onConnectedCallback) {
            this.onConnectedCallback(false);
          }
        });

        connection.on('error', (err) => {
          onError(err);
        });
      });

      this.peer.on('error', (err) => {
        onError(err);
      });
    } catch (e) {
      onError(e);
    }
  }

  private setupConnection() {
    if (!this.conn) return;

    this.conn.on('data', (data) => {
      if (this.onMessageCallback) {
        this.onMessageCallback(data as NetworkMessage);
      }
    });

    this.conn.on('close', () => {
      if (this.onDisconnectedCallback) {
        this.onDisconnectedCallback();
      }
    });
  }

  // Gửi thông điệp mạng
  sendMessage(msg: NetworkMessage) {
    if (this.conn && this.conn.open) {
      this.conn.send(msg);
    }
  }

  // Dọn dẹp kết nối
  cleanup() {
    if (this.conn) {
      this.conn.close();
      this.conn = null;
    }
    if (this.peer) {
      this.peer.destroy();
      this.peer = null;
    }
    this.currentRoomId = null;
    this.isHost = false;
  }
}

export const networkManager = new NetworkManager();
