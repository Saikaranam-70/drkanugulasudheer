import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Maximize2,
  MessageSquare,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  Send,
  Shield,
  Video,
  VideoOff,
  Wifi,
} from 'lucide-react';

interface VideoCallRoomProps {
  roomCode: string;
  role: 'doctor' | 'patient';
  wsToken: string;
  bookingRef: string;
  patientName: string;
  appointmentDate: string;
  timeSlot: string;
  onExit: () => void;
}

interface ChatMessage {
  id: string;
  senderRole: 'doctor' | 'patient';
  senderName: string;
  text: string;
  time: string;
}

type ConnectionStatus =
  | 'initializing'
  | 'waiting_room'
  | 'connecting'
  | 'connected'
  | 'peer_left'
  | 'ended'
  | 'error';

function getIceServers(): RTCIceServer[] {
  try {
    const raw = import.meta.env.VITE_ICE_SERVERS as string | undefined;
    if (raw) return JSON.parse(raw) as RTCIceServer[];
  } catch {
    // fallback
  }
  return [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ];
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const VideoCallRoom: React.FC<VideoCallRoomProps> = ({
  roomCode,
  role,
  wsToken,
  bookingRef,
  patientName,
  appointmentDate,
  timeSlot,
  onExit,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);

  const [status, setStatus] = useState<ConnectionStatus>('initializing');
  const [statusMessage, setStatusMessage] = useState('Requesting camera and microphone access...');
  const [micEnabled, setMicEnabled] = useState(true);
  const [camEnabled, setCamEnabled] = useState(true);
  const [remotePeerPresent, setRemotePeerPresent] = useState(false);
  const [remoteMediaState, setRemoteMediaState] = useState({ mic: true, cam: true });
  const [mediaError, setMediaError] = useState<string | null>(null);

  const [callSeconds, setCallSeconds] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');

  const [videoDevices, setVideoDevices] = useState<MediaDeviceInfo[]>([]);
  const [audioDevices, setAudioDevices] = useState<MediaDeviceInfo[]>([]);
  const [selectedVideoId, setSelectedVideoId] = useState('');
  const [selectedAudioId, setSelectedAudioId] = useState('');

  // Call duration timer while connected
  useEffect(() => {
    if (status !== 'connected') return;
    const id = setInterval(() => {
      setCallSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [status]);

  // Listen to fullscreen state changes
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    let closed = false;

    const cleanup = () => {
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.close();
      }
      wsRef.current = null;
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((t) => t.stop());
        localStreamRef.current = null;
      }
    };

    const createPeerConnection = (ws: WebSocket, stream: MediaStream) => {
      if (pcRef.current) {
        pcRef.current.close();
      }
      const pc = new RTCPeerConnection({ iceServers: getIceServers() });
      pcRef.current = pc;

      stream.getTracks().forEach((track) => {
        pc.addTrack(track, stream);
      });

      pc.onicecandidate = (event) => {
        if (event.candidate && ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'webrtc-ice-candidate',
              payload: event.candidate.toJSON(),
            })
          );
        }
      };

      pc.ontrack = (event) => {
        const [remoteStream] = event.streams;
        if (remoteVideoRef.current && remoteStream) {
          remoteVideoRef.current.srcObject = remoteStream;
        }
      };

      pc.onconnectionstatechange = () => {
        if (closed) return;
        const state = pc.connectionState;
        if (state === 'connected') {
          setStatus('connected');
          setStatusMessage('Encrypted peer-to-peer consultation active');
        } else if (state === 'connecting') {
          setStatus('connecting');
          setStatusMessage('Establishing secure media connection...');
        } else if (state === 'failed' || state === 'disconnected') {
          setStatus('peer_left');
          setStatusMessage('Connection interrupted. Waiting for peer to reconnect...');
        }
      };

      return pc;
    };

    const start = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: { echoCancellation: true, noiseSuppression: true },
        });

        if (closed) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        localStreamRef.current = stream;
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }

        // Populate media devices list
        navigator.mediaDevices
          .enumerateDevices()
          .then((devices) => {
            if (closed) return;
            const vids = devices.filter((d) => d.kind === 'videoinput');
            const auds = devices.filter((d) => d.kind === 'audioinput');
            setVideoDevices(vids);
            setAudioDevices(auds);
            const activeVid = stream.getVideoTracks()[0]?.getSettings().deviceId;
            const activeAud = stream.getAudioTracks()[0]?.getSettings().deviceId;
            if (activeVid) setSelectedVideoId(activeVid);
            if (activeAud) setSelectedAudioId(activeAud);
          })
          .catch(() => { });

        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws/video?roomCode=${encodeURIComponent(
          roomCode
        )}&role=${encodeURIComponent(role)}&token=${encodeURIComponent(wsToken)}`;

        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          if (closed) return;
          setStatus('waiting_room');
          setStatusMessage(
            role === 'patient'
              ? 'Waiting Room: Waiting for Dr. Kanugula Sudheer to join...'
              : 'Waiting for patient to enter the room...'
          );
        };

        ws.onmessage = async (event) => {
          if (closed) return;
          const msg = JSON.parse(event.data as string) as {
            type: string;
            fromRole?: 'doctor' | 'patient';
            payload?: Record<string, unknown>;
          };

          if (msg.type === 'room-state') {
            const peers = (msg.payload?.peers as Array<{ role: string; name: string }>) || [];
            const otherPresent = peers.some((p) => p.role !== role);
            setRemotePeerPresent(otherPresent);

            if (otherPresent) {
              setStatus('connecting');
              setStatusMessage('Both participants in room. Connecting video...');
              if (role === 'doctor') {
                const pc = createPeerConnection(ws, stream);
                const offer = await pc.createOffer();
                await pc.setLocalDescription(offer);
                ws.send(JSON.stringify({ type: 'webrtc-offer', payload: offer }));
              }
            } else {
              if (pcRef.current) {
                pcRef.current.close();
                pcRef.current = null;
              }
              if (remoteVideoRef.current) {
                remoteVideoRef.current.srcObject = null;
              }
              setStatus('waiting_room');
              setStatusMessage(
                role === 'patient'
                  ? 'Waiting Room: You are verified. Waiting for Dr. Kanugula Sudheer to join...'
                  : 'Waiting for patient to join the video room...'
              );
            }
          } else if (msg.type === 'webrtc-offer') {
            const pc = createPeerConnection(ws, stream);
            await pc.setRemoteDescription(
              new RTCSessionDescription(msg.payload as unknown as RTCSessionDescriptionInit)
            );
            for (const cand of pendingCandidatesRef.current) {
              await pc.addIceCandidate(new RTCIceCandidate(cand));
            }
            pendingCandidatesRef.current = [];
            const answer = await pc.createAnswer();
            await pc.setLocalDescription(answer);
            ws.send(JSON.stringify({ type: 'webrtc-answer', payload: answer }));
          } else if (msg.type === 'webrtc-answer') {
            if (pcRef.current) {
              await pcRef.current.setRemoteDescription(
                new RTCSessionDescription(msg.payload as unknown as RTCSessionDescriptionInit)
              );
              for (const cand of pendingCandidatesRef.current) {
                await pcRef.current.addIceCandidate(new RTCIceCandidate(cand));
              }
              pendingCandidatesRef.current = [];
            }
          } else if (msg.type === 'webrtc-ice-candidate') {
            const candidate = msg.payload as unknown as RTCIceCandidateInit;
            if (pcRef.current && pcRef.current.remoteDescription) {
              await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
            } else {
              pendingCandidatesRef.current.push(candidate);
            }
          } else if (msg.type === 'media-state') {
            const state = msg.payload as { mic?: boolean; cam?: boolean };
            setRemoteMediaState({
              mic: state.mic ?? true,
              cam: state.cam ?? true,
            });
          } else if (msg.type === 'chat-message') {
            const chat = msg.payload as { id?: string; text?: string; time?: string };
            if (chat?.text) {
              setChatMessages((prev) => [
                ...prev,
                {
                  id: chat.id || String(Date.now()),
                  senderRole: msg.fromRole || (role === 'doctor' ? 'patient' : 'doctor'),
                  senderName:
                    msg.fromRole === 'doctor' ? 'Dr. Kanugula Sudheer' : patientName,
                  text: chat.text!,
                  time: chat.time || '',
                },
              ]);
            }
          } else if (msg.type === 'peer-left') {
            setRemotePeerPresent(false);
            if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
            setStatus('peer_left');
            setStatusMessage('The other participant left the consultation room.');
          } else if (msg.type === 'call-ended') {
            setStatus('ended');
            setStatusMessage('The consultation call has ended.');
            cleanup();
          }
        };

        ws.onerror = () => {
          if (!closed) {
            setStatus('error');
            setStatusMessage('Unable to connect to signaling server. Please retry.');
          }
        };

        ws.onclose = (ev) => {
          if (!closed && ev.code >= 4000) {
            setStatus('error');
            setStatusMessage(ev.reason || 'Room access closed or unauthorized.');
          }
        };
      } catch (err) {
        if (!closed) {
          setStatus('error');
          setMediaError(
            err instanceof Error
              ? err.message
              : 'Camera or microphone permission is required for video consultation.'
          );
          setStatusMessage('Camera / microphone access unavailable.');
        }
      }
    };

    start();

    return () => {
      closed = true;
      cleanup();
    };
}, [roomCode, role, wsToken, patientName]);

const switchDevice = async (kind: 'video' | 'audio', deviceId: string) => {
  const stream = localStreamRef.current;
  if (!stream) return;
  try {
    const replacement = await navigator.mediaDevices.getUserMedia(
      kind === 'video'
        ? { video: { deviceId: { exact: deviceId } } }
        : { audio: { deviceId: { exact: deviceId } } }
    );
    const newTrack =
      kind === 'video' ? replacement.getVideoTracks()[0] : replacement.getAudioTracks()[0];
    if (!newTrack) return;

    const oldTrack =
      kind === 'video' ? stream.getVideoTracks()[0] : stream.getAudioTracks()[0];
    if (oldTrack) {
      newTrack.enabled = oldTrack.enabled;
      stream.removeTrack(oldTrack);
      oldTrack.stop();
    }
    stream.addTrack(newTrack);

    const sender = pcRef.current
      ?.getSenders()
      .find((s) => s.track && s.track.kind === kind);
    if (sender) {
      await sender.replaceTrack(newTrack);
    }

    if (kind === 'video') {
      setSelectedVideoId(deviceId);
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
    } else {
      setSelectedAudioId(deviceId);
    }
  } catch {
    // ignore if device unavailable
  }
};

const toggleMic = () => {
  const stream = localStreamRef.current;
  if (!stream) return;
  const next = !micEnabled;
  stream.getAudioTracks().forEach((t) => {
    t.enabled = next;
  });
  setMicEnabled(next);
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    wsRef.current.send(
      JSON.stringify({ type: 'media-state', payload: { mic: next, cam: camEnabled } })
    );
  }
};

const toggleCam = () => {
  const stream = localStreamRef.current;
  if (!stream) return;
  const next = !camEnabled;
  stream.getVideoTracks().forEach((t) => {
    t.enabled = next;
  });
  setCamEnabled(next);
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    wsRef.current.send(
      JSON.stringify({ type: 'media-state', payload: { mic: micEnabled, cam: next } })
    );
  }
};

const toggleFullscreen = async () => {
  if (!containerRef.current) return;
  if (!document.fullscreenElement) {
    await containerRef.current.requestFullscreen().catch(() => { });
  } else {
    await document.exitFullscreen().catch(() => { });
  }
};

const sendChat = (e: React.FormEvent) => {
  e.preventDefault();
  const text = chatInput.trim();
  if (!text || wsRef.current?.readyState !== WebSocket.OPEN) return;
  const nowTime = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });
  const payload = { id: String(Date.now()), text, time: nowTime };
  wsRef.current.send(JSON.stringify({ type: 'chat-message', payload }));
  setChatMessages((prev) => [
    ...prev,
    {
      id: payload.id,
      senderRole: role,
      senderName: role === 'doctor' ? 'Dr. Kanugula Sudheer' : patientName,
      text,
      time: nowTime,
    },
  ]);
  setChatInput('');
};

const handleEndCall = () => {
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    wsRef.current.send(JSON.stringify({ type: 'call-ended' }));
    wsRef.current.close();
  }
  if (pcRef.current) {
    pcRef.current.close();
    pcRef.current = null;
  }
  if (localStreamRef.current) {
    localStreamRef.current.getTracks().forEach((t) => t.stop());
    localStreamRef.current = null;
  }
  setStatus('ended');
  setStatusMessage('Consultation call ended.');
  onExit();
};

return (
    <div
      ref={containerRef}
      className="rounded-[28px] bg-[#0F2F2E] text-white p-4 sm:p-6 shadow-editorial space-y-5"
    >
      {/* Top Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2 text-xs text-[#B9E4D8] font-semibold">
            <Shield className="h-3.5 w-3.5" />
            <span>Private In-Website Video Room • {bookingRef}</span>
          </div>
          <p className="font-heading text-base sm:text-lg font-bold text-white">
            {role === 'doctor' ? `Patient: ${patientName}` : 'Dr. Kanugula Sudheer'}
          </p>
          <p className="text-xs text-white/65">
            Scheduled: {appointmentDate} at {timeSlot}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {status === 'connected' && (
            <span className="rounded-full bg-[#1C7770] px-3.5 py-1.5 font-mono text-xs font-bold text-[#B9E4D8]">
              {formatDuration(callSeconds)}
            </span>
          )}
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-semibold">
            {status === 'connected' ? (
              <CheckCircle2 className="h-4 w-4 text-[#B9E4D8]" />
            ) : status === 'error' ? (
              <AlertCircle className="h-4 w-4 text-red-300" />
            ) : (
              <Wifi className="h-4 w-4 text-[#B9E4D8] animate-pulse" />
            )}
            <span>{statusMessage}</span>
          </div>
        </div>
      </div>

        {mediaError && (
          <div className="rounded-2xl bg-red-950/60 border border-red-400/30 p-4 text-sm text-red-100">
            {mediaError} Please grant browser camera and microphone permissions and retry.
          </div>
        )}

        {/* Video Stage + Self Preview + In-Call Consultation Chat */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Remote Video (Primary Stage) */}
            <div
              className={`${chatOpen ? 'lg:col-span-8' : 'lg:col-span-12'
                } relative aspect-video rounded-2xl overflow-hidden bg-[#091F1E] border border-white/10 flex items-center justify-center`}
            >
              <video
                ref={remoteVideoRef}
                autoPlay
                playsInline
                className={`h-full w-full object-cover ${remotePeerPresent ? 'block' : 'hidden'}`}
              />

              {!remotePeerPresent && (
                <div className="text-center px-6 py-10 space-y-3 max-w-md">
                  <Loader2 className="h-8 w-8 animate-spin text-[#B9E4D8] mx-auto" />
                  <p className="font-heading text-lg font-bold text-white">
                    {role === 'patient' ? 'Waiting Room' : 'Ready for Patient'}
                  </p>
                  <p className="text-xs sm:text-sm text-white/70 leading-relaxed">{statusMessage}</p>
                </div>
              )}

                {/* Picture-in-Picture Local Video inside Stage */}
                <div className="absolute bottom-3 right-3 w-32 sm:w-44 aspect-video rounded-xl overflow-hidden bg-[#0F2F2E] border border-white/25 shadow-lg">
                  <video
                    ref={localVideoRef}
                    autoPlay
                    muted
                    playsInline
                    className={`h-full w-full object-cover -scale-x-100 ${camEnabled ? 'block' : 'hidden'}`}
                  />
                  {!camEnabled && (
              <div className="h-full w-full flex flex-col items-center justify-center text-white/60 text-[10px] gap-1">
                <VideoOff className="h-4 w-4" />
                <span>Camera Off</span>
              </div>
            )}
            <span className="absolute bottom-1 left-1.5 rounded bg-black/60 px-1.5 py-0.5 text-[10px] font-medium">
              You
            </span>
          </div>

          {remotePeerPresent && (
            <div className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-black/55 backdrop-blur-md px-3 py-1.5 text-xs">
              <span>{role === 'doctor' ? patientName : 'Dr. Kanugula Sudheer'}</span>
              {!remoteMediaState.mic && <MicOff className="h-3.5 w-3.5 text-red-300" />}
            </div>
          )}
        </div>

        {/* In-Call Consultation Notes / Chat Panel */}
                  {chatOpen && (
                    <div className="lg:col-span-4 rounded-2xl bg-[#0B2524] border border-white/10 flex flex-col justify-between min-h-[280px] max-h-[460px]">
                      <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#B9E4D8] flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5" /> Consultation Chat
                        </span>
                        <span className="text-[10px] text-white/50">Session-only</span>
                      </div>

                      <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 text-xs">
                        {chatMessages.length === 0 ? (
                          <p className="text-white/45 text-center py-8">
                            Share medicine names, questions, or quick notes during your video visit.
                          </p>
                        ) : (
                          chatMessages.map((m) => {
                            const isMine = m.senderRole === role;
                            return (
                              <div
                                key={m.id}
                                className={`rounded-xl px-3 py-2 max-w-[88%] ${isMine
                                    ? 'ml-auto bg-[#1C7770] text-white'
                                    : 'mr-auto bg-white/10 text-white/90'
                                  }`}
                              >
                                <p className="text-[10px] opacity-75 mb-0.5">
                                  {isMine ? 'You' : m.senderName} • {m.time}
                                </p>
                                <p className="leading-relaxed break-words">{m.text}</p>
                              </div>
                            );
                          })
                        )}
                      </div>

                      <form onSubmit={sendChat} className="p-2.5 border-t border-white/10 flex gap-2">
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder="Type a message..."
                          className="flex-1 min-w-0 rounded-xl bg-white/10 border border-white/10 px-3 py-2 text-xs text-white placeholder:text-white/45 focus:outline-none focus:border-[#B9E4D8]"
                        />
                        <button
                          type="submit"
                          aria-label="Send message"
                          className="rounded-xl bg-[#B9E4D8] px-3 py-2 text-[#123C3A] hover:bg-white transition-colors"
                        >
                          <Send className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    </div>
        )}
              </div>

                {/* Device Selectors & Call Controls */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 pt-2 border-t border-white/10">
                  {/* Device Selectors */}
                  <div className="flex flex-wrap items-center gap-2 text-xs w-full md:w-auto justify-center md:justify-start">
                    {audioDevices.length > 0 && (
                      <select
                        aria-label="Select Microphone"
                        value={selectedAudioId}
                        onChange={(e) => switchDevice('audio', e.target.value)}
                        className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white max-w-[180px]"
                      >
                        {audioDevices.map((d, i) => (
                          <option key={d.deviceId} value={d.deviceId} className="text-slate-900">
                            {d.label || `Microphone ${i + 1}`}
                          </option>
                        ))}
                      </select>
                    )}
                    {videoDevices.length > 0 && (
                      <select
                        aria-label="Select Camera"
                        value={selectedVideoId}
                        onChange={(e) => switchDevice('video', e.target.value)}
                        className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs text-white max-w-[180px]"
                      >
                        {videoDevices.map((d, i) => (
                          <option key={d.deviceId} value={d.deviceId} className="text-slate-900">
                            {d.label || `Camera ${i + 1}`}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  {/* Main Controls */}
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={toggleMic}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${micEnabled ? 'bg-white/12 text-white hover:bg-white/20' : 'bg-red-500/85 text-white'
                        }`}
                    >
                      {micEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
                      <span>{micEnabled ? 'Mute' : 'Unmute'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleCam}
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${camEnabled ? 'bg-white/12 text-white hover:bg-white/20' : 'bg-red-500/85 text-white'
                        }`}
                    >
                      {camEnabled ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
                      <span>{camEnabled ? 'Camera Off' : 'Camera On'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChatOpen((v) => !v)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-colors ${chatOpen ? 'bg-[#1C7770] text-white' : 'bg-white/12 text-white hover:bg-white/20'
                        }`}
                    >
                      <MessageSquare className="h-4 w-4" />
                      <span>Chat</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      aria-label="Toggle Fullscreen"
                      className="inline-flex items-center justify-center rounded-full bg-white/12 p-2.5 text-white hover:bg-white/20 transition-colors"
                    >
                      {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
                    </button>

                    <button
                      type="button"
                      onClick={handleEndCall}
                      className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-red-700 transition-colors"
                    >
                      <PhoneOff className="h-4 w-4" />
                      <span>End Call</span>
                    </button>
                  </div>
                </div>
              </div>
              );
};
