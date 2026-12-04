import { Server as HttpServer } from 'node:http';
import { WebSocket, WebSocketServer } from 'ws';
import { DbClient } from './db.js';
import { verifyAdminToken } from './auth.js';

interface RoomPeer {
  ws: WebSocket;
  role: 'doctor' | 'patient';
  name: string;
}

interface SignalMessage {
  type: string;
  payload?: unknown;
}

const rooms = new Map<string, Set<RoomPeer>>();

function broadcastRoomState(roomCode: string): void {
  const peers = rooms.get(roomCode);
  if (!peers) return;
  const list = Array.from(peers).map((p) => ({ role: p.role, name: p.name }));
  const msg = JSON.stringify({ type: 'room-state', payload: { peers: list } });
  for (const peer of peers) {
    if (peer.ws.readyState === WebSocket.OPEN) {
      peer.ws.send(msg);
    }
  }
}

function sendToOtherPeers(roomCode: string, sender: RoomPeer, data: string): void {
  const peers = rooms.get(roomCode);
  if (!peers) return;
  for (const peer of peers) {
    if (peer !== sender && peer.ws.readyState === WebSocket.OPEN) {
      peer.ws.send(data);
    }
  }
}

export function attachVideoSignaling(server: HttpServer, db: DbClient): void {
  const wss = new WebSocketServer({ server, path: '/ws/video' });

  wss.on('connection', async (ws, req) => {
    try {
      const url = new URL(req.url || '', 'http://localhost');
      const roomCode = (url.searchParams.get('roomCode') || '').trim();
      const roleParam = (url.searchParams.get('role') || 'patient').trim();
      const token = (url.searchParams.get('token') || '').trim();

      if (!roomCode) {
        ws.close(4001, 'Missing room code');
        return;
      }

      const appointment = await db.get<{
        id: number;
        booking_ref: string;
        patient_name: string;
        consultation_type: string;
        status: string;
        video_room_code: string;
        video_patient_token: string;
        video_room_status: string;
      }>('SELECT * FROM appointments WHERE video_room_code = ?', [roomCode]);

      if (!appointment || appointment.consultation_type !== 'online_video') {
        ws.close(4004, 'Video room not found');
        return;
      }

      if (appointment.status !== 'confirmed') {
        ws.close(4003, 'Appointment is not confirmed');
        return;
      }

      if (appointment.video_room_status !== 'ready' && appointment.video_room_status !== 'live') {
        ws.close(4003, 'Meeting room is not active');
        return;
      }

      let peerRole: 'doctor' | 'patient' = 'patient';
      let peerName = appointment.patient_name;

      if (roleParam === 'doctor') {
        const admin = verifyAdminToken(token);
        if (!admin) {
          ws.close(4003, 'Doctor authentication failed');
          return;
        }
        peerRole = 'doctor';
        peerName = 'Dr. Kanugula Sudheer';
      } else {
        if (!token || token !== appointment.video_patient_token) {
          ws.close(4003, 'Invalid patient access token');
          return;
        }
        peerRole = 'patient';
        peerName = appointment.patient_name;
      }

      if (!rooms.has(roomCode)) {
        rooms.set(roomCode, new Set());
      }
      const roomPeers = rooms.get(roomCode)!;

      // Replace stale connection of the same role if reconnecting
      for (const existing of roomPeers) {
        if (existing.role === peerRole) {
          try {
            existing.ws.close(4009, 'Replaced by new connection');
          } catch {
            // ignore
          }
          roomPeers.delete(existing);
        }
      }

      const peer: RoomPeer = { ws, role: peerRole, name: peerName };
      roomPeers.add(peer);

      if (peerRole === 'doctor' && appointment.video_room_status === 'ready') {
        await db.run(
          'UPDATE appointments SET video_room_status = ?, updated_at = ? WHERE id = ?',
          ['live', new Date().toISOString(), appointment.id]
        );
      }

      ws.send(
        JSON.stringify({
          type: 'welcome',
          payload: {
            roomCode,
            role: peerRole,
            name: peerName,
            bookingRef: appointment.booking_ref,
          },
        })
      );

      broadcastRoomState(roomCode);

      ws.on('message', (raw) => {
        try {
          const parsed = JSON.parse(raw.toString()) as SignalMessage;
          if (!parsed || typeof parsed.type !== 'string') return;
          const allowedTypes = new Set([
            'webrtc-offer',
            'webrtc-answer',
            'webrtc-ice-candidate',
            'media-state',
            'chat-message',
            'doctor-admit',
            'call-ended',
          ]);
          if (!allowedTypes.has(parsed.type)) return;

          sendToOtherPeers(
            roomCode,
            peer,
            JSON.stringify({
              type: parsed.type,
              fromRole: peer.role,
              payload: parsed.payload,
            })
          );
        } catch {
          // ignore malformed messages
        }
      });

      ws.on('close', () => {
        const set = rooms.get(roomCode);
        if (set) {
          set.delete(peer);
          if (set.size === 0) {
            rooms.delete(roomCode);
          } else {
            sendToOtherPeers(
              roomCode,
              peer,
              JSON.stringify({ type: 'peer-left', payload: { role: peer.role } })
            );
            broadcastRoomState(roomCode);
          }
        }
      });
    } catch {
      ws.close(1011, 'Internal signaling error');
    }
  });
}
