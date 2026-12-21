package com.drsudheer.clinic.ui.screens

import android.Manifest
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioManager
import android.net.Uri
import android.os.Handler
import android.os.Looper
import android.provider.Settings
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.Chat
import androidx.compose.material.icons.automirrored.rounded.Send
import androidx.compose.material.icons.automirrored.rounded.VolumeOff
import androidx.compose.material.icons.automirrored.rounded.VolumeUp
import androidx.compose.material.icons.rounded.CallEnd
import androidx.compose.material.icons.rounded.Cameraswitch
import androidx.compose.material.icons.rounded.Close
import androidx.compose.material.icons.rounded.Lock
import androidx.compose.material.icons.rounded.Mic
import androidx.compose.material.icons.rounded.MicOff
import androidx.compose.material.icons.rounded.Videocam
import androidx.compose.material.icons.rounded.VideocamOff
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.core.content.ContextCompat
import com.drsudheer.clinic.R
import com.drsudheer.clinic.ui.VideoSessionInfo
import com.drsudheer.clinic.ui.theme.ClinicTheme
import com.drsudheer.clinic.ui.theme.DangerRose
import com.drsudheer.clinic.ui.theme.MintAccent
import com.drsudheer.clinic.ui.theme.PrimaryClinicButton
import com.drsudheer.clinic.ui.theme.SurfaceWhite
import kotlinx.coroutines.delay
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.Response
import okhttp3.WebSocket
import okhttp3.WebSocketListener
import org.json.JSONObject
import org.webrtc.AudioSource
import org.webrtc.AudioTrack
import org.webrtc.Camera2Enumerator
import org.webrtc.CameraVideoCapturer
import org.webrtc.DataChannel
import org.webrtc.DefaultVideoDecoderFactory
import org.webrtc.DefaultVideoEncoderFactory
import org.webrtc.EglBase
import org.webrtc.IceCandidate
import org.webrtc.MediaConstraints
import org.webrtc.MediaStream
import org.webrtc.PeerConnection
import org.webrtc.PeerConnectionFactory
import org.webrtc.RendererCommon
import org.webrtc.RtpReceiver
import org.webrtc.RtpTransceiver
import org.webrtc.SdpObserver
import org.webrtc.SessionDescription
import org.webrtc.SurfaceTextureHelper
import org.webrtc.SurfaceViewRenderer
import org.webrtc.VideoSource
import org.webrtc.VideoTrack
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private data class InCallChatMessage(
    val id: String,
    val fromDoctor: Boolean,
    val text: String,
    val time: String,
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun NativeVideoCallDialog(
    session: VideoSessionInfo,
    wsUrl: String,
    patientName: String,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    var permissionsReady by remember {
        mutableStateOf(
            ContextCompat.checkSelfPermission(context, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED &&
                ContextCompat.checkSelfPermission(context, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED,
        )
    }

    var hasRequestedOnce by remember { mutableStateOf(false) }

    val permissionLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions(),
    ) { result ->
        hasRequestedOnce = true
        permissionsReady = result[Manifest.permission.CAMERA] == true &&
            result[Manifest.permission.RECORD_AUDIO] == true
    }

    Dialog(
        onDismissRequest = onDismiss,
        properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false),
    ) {
        if (!permissionsReady) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(Color(0xFF0A1615))
                    .padding(24.dp),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    Text(
                        text = "Camera & Microphone Access",
                        color = SurfaceWhite,
                        fontSize = 20.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = "Your camera and microphone are used strictly for live encrypted audio and video during your private consultation with Dr. Kanugula Sudheer. Consultations are never recorded or stored.",
                        color = Color(0xFFAEC2BE),
                        fontSize = 14.sp,
                    )
                    PrimaryClinicButton(
                        onClick = {
                            permissionLauncher.launch(arrayOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO))
                        },
                        containerColor = MintAccent,
                        contentColor = Color(0xFF123C3A),
                    ) {
                        Text("Continue & Allow Camera & Mic", color = Color(0xFF123C3A), fontWeight = FontWeight.Bold)
                    }
                    if (hasRequestedOnce) {
                        PrimaryClinicButton(
                            onClick = {
                                val intent = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                                    data = Uri.fromParts("package", context.packageName, null)
                                }
                                context.startActivity(intent)
                            },
                            containerColor = Color.White.copy(alpha = 0.14f),
                            contentColor = SurfaceWhite,
                        ) {
                            Text("Open App Settings", color = SurfaceWhite, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        } else {
            NativeWebRtcCallContent(
                session = session,
                wsUrl = wsUrl,
                patientName = patientName,
                onDismiss = onDismiss,
            )
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun NativeWebRtcCallContent(
    session: VideoSessionInfo,
    wsUrl: String,
    patientName: String,
    onDismiss: () -> Unit,
) {
    val context = LocalContext.current
    val mainHandler = remember { Handler(Looper.getMainLooper()) }

    var statusText by remember { mutableStateOf("Connecting to room...") }
    var isDoctorPresent by remember { mutableStateOf(false) }
    var isConnected by remember { mutableStateOf(false) }
    var doctorMicOn by remember { mutableStateOf(true) }
    var doctorCamOn by remember { mutableStateOf(true) }

    var micEnabled by remember { mutableStateOf(true) }
    var camEnabled by remember { mutableStateOf(true) }
    var speakerOn by remember { mutableStateOf(true) }
    var callSeconds by remember { mutableIntStateOf(0) }

    var showChatSheet by remember { mutableStateOf(false) }
    var chatInput by remember { mutableStateOf("") }
    val chatMessages = remember { mutableStateListOf<InCallChatMessage>() }

    // WebRTC Core Objects
    val eglBase = remember { EglBase.create() }
    val localRenderer = remember { SurfaceViewRenderer(context) }
    val remoteRenderer = remember { SurfaceViewRenderer(context) }

    val wsRef = remember { mutableStateOf<WebSocket?>(null) }
    val pcRef = remember { mutableStateOf<PeerConnection?>(null) }
    val capturerRef = remember { mutableStateOf<CameraVideoCapturer?>(null) }
    val localVideoTrackRef = remember { mutableStateOf<VideoTrack?>(null) }
    val localAudioTrackRef = remember { mutableStateOf<AudioTrack?>(null) }
    val pendingCandidates = remember { mutableListOf<IceCandidate>() }

    // Audio routing for call speakerphone
    LaunchedEffect(speakerOn) {
        val am = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
        am?.mode = AudioManager.MODE_IN_COMMUNICATION
        @Suppress("DEPRECATION")
        am?.isSpeakerphoneOn = speakerOn
    }

    // Call duration timer
    LaunchedEffect(isConnected) {
        if (!isConnected) return@LaunchedEffect
        while (true) {
            delay(1000)
            callSeconds++
        }
    }

    // Setup PeerConnectionFactory, local media, and OkHttp WebSocket signaling
    DisposableEffect(session.roomCode, wsUrl) {
        localRenderer.init(eglBase.eglBaseContext, null)
        localRenderer.setScalingType(RendererCommon.ScalingType.SCALE_ASPECT_FILL)
        localRenderer.setMirror(true)
        localRenderer.setZOrderMediaOverlay(true)

        remoteRenderer.init(eglBase.eglBaseContext, null)
        remoteRenderer.setScalingType(RendererCommon.ScalingType.SCALE_ASPECT_FILL)
        remoteRenderer.setMirror(false)

        PeerConnectionFactory.initialize(
            PeerConnectionFactory.InitializationOptions.builder(context).createInitializationOptions(),
        )
        val factory = PeerConnectionFactory.builder()
            .setVideoEncoderFactory(DefaultVideoEncoderFactory(eglBase.eglBaseContext, true, true))
            .setVideoDecoderFactory(DefaultVideoDecoderFactory(eglBase.eglBaseContext))
            .createPeerConnectionFactory()

        val enumerator = Camera2Enumerator(context)
        val deviceNames = enumerator.deviceNames
        val chosenCamera = deviceNames.firstOrNull { enumerator.isFrontFacing(it) } ?: deviceNames.firstOrNull()
        val capturer = chosenCamera?.let { enumerator.createCapturer(it, null) }
        capturerRef.value = capturer

        val surfaceHelper = SurfaceTextureHelper.create("CaptureThread", eglBase.eglBaseContext)
        val videoSource: VideoSource = factory.createVideoSource(capturer?.isScreencast ?: false)
        capturer?.initialize(surfaceHelper, context, videoSource.capturerObserver)
        runCatching { capturer?.startCapture(1280, 720, 30) }

        val localVideoTrack = factory.createVideoTrack("ARDAMSv0", videoSource)
        localVideoTrack.addSink(localRenderer)
        localVideoTrackRef.value = localVideoTrack

        val audioSource: AudioSource = factory.createAudioSource(MediaConstraints())
        val localAudioTrack = factory.createAudioTrack("ARDAMSa0", audioSource)
        localAudioTrackRef.value = localAudioTrack

        fun createPeerConnection(ws: WebSocket): PeerConnection? {
            pcRef.value?.close()
            pendingCandidates.clear()

            val iceServers = listOf(
                PeerConnection.IceServer.builder("stun:stun.l.google.com:19302").createIceServer(),
                PeerConnection.IceServer.builder("stun:stun1.l.google.com:19302").createIceServer(),
            )
            val rtcConfig = PeerConnection.RTCConfiguration(iceServers).apply {
                sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN
            }

            val pc = factory.createPeerConnection(
                rtcConfig,
                object : PeerConnection.Observer {
                    override fun onIceCandidate(candidate: IceCandidate) {
                        val msg = JSONObject().apply {
                            put("type", "webrtc-ice-candidate")
                            put(
                                "payload",
                                JSONObject().apply {
                                    put("candidate", candidate.sdp)
                                    put("sdpMid", candidate.sdpMid)
                                    put("sdpMLineIndex", candidate.sdpMLineIndex)
                                },
                            )
                        }
                        ws.send(msg.toString())
                    }

                    override fun onTrack(transceiver: RtpTransceiver?) {
                        val track = transceiver?.receiver?.track()
                        if (track is VideoTrack) {
                            mainHandler.post {
                                track.addSink(remoteRenderer)
                            }
                        }
                    }

                    override fun onIceConnectionChange(state: PeerConnection.IceConnectionState?) {
                        mainHandler.post {
                            when (state) {
                                PeerConnection.IceConnectionState.CONNECTED,
                                PeerConnection.IceConnectionState.COMPLETED,
                                -> {
                                    isConnected = true
                                    statusText = "Connected • Encrypted"
                                }
                                PeerConnection.IceConnectionState.DISCONNECTED,
                                PeerConnection.IceConnectionState.FAILED,
                                -> {
                                    isConnected = false
                                    statusText = "Reconnecting..."
                                }
                                else -> {}
                            }
                        }
                    }

                    override fun onSignalingChange(p0: PeerConnection.SignalingState?) {}
                    override fun onIceConnectionReceivingChange(p0: Boolean) {}
                    override fun onIceGatheringChange(p0: PeerConnection.IceGatheringState?) {}
                    override fun onIceCandidatesRemoved(p0: Array<out IceCandidate>?) {}
                    override fun onAddStream(p0: MediaStream?) {}
                    override fun onRemoveStream(p0: MediaStream?) {}
                    override fun onDataChannel(p0: DataChannel?) {}
                    override fun onRenegotiationNeeded() {}
                    override fun onAddTrack(p0: RtpReceiver?, p1: Array<out MediaStream>?) {}
                },
            )

            pc?.addTrack(localVideoTrack, listOf("ARDAMS"))
            pc?.addTrack(localAudioTrack, listOf("ARDAMS"))
            pcRef.value = pc
            return pc
        }

        val client = OkHttpClient()
        val request = Request.Builder().url(wsUrl).build()
        val ws = client.newWebSocket(
            request,
            object : WebSocketListener() {
                override fun onOpen(webSocket: WebSocket, response: Response) {
                    mainHandler.post {
                        statusText = "Waiting Room • Waiting for Dr. Sudheer"
                    }
                }

                override fun onMessage(webSocket: WebSocket, text: String) {
                    val root = runCatching { JSONObject(text) }.getOrNull() ?: return
                    val type = root.optString("type")
                    val payload = root.optJSONObject("payload")

                    when (type) {
                        "room-state" -> {
                            val peers = payload?.optJSONArray("peers")
                            var docHere = false
                            if (peers != null) {
                                for (i in 0 until peers.length()) {
                                    if (peers.optJSONObject(i)?.optString("role") == "doctor") {
                                        docHere = true
                                    }
                                }
                            }
                            mainHandler.post {
                                isDoctorPresent = docHere
                                if (!docHere) {
                                    isConnected = false
                                    statusText = "Waiting Room • Waiting for Dr. Sudheer"
                                    pcRef.value?.close()
                                    pcRef.value = null
                                } else {
                                    statusText = "Dr. Sudheer joined • Connecting..."
                                }
                            }
                        }

                        "webrtc-offer" -> {
                            val sdp = payload?.optString("sdp").orEmpty()
                            if (sdp.isBlank()) return
                            val pc = createPeerConnection(webSocket) ?: return
                            val remoteDesc = SessionDescription(SessionDescription.Type.OFFER, sdp)
                            pc.setRemoteDescription(
                                object : SdpObserver {
                                    override fun onSetSuccess() {
                                        pendingCandidates.forEach { pc.addIceCandidate(it) }
                                        pendingCandidates.clear()
                                        pc.createAnswer(
                                            object : SdpObserver {
                                                override fun onCreateSuccess(answer: SessionDescription?) {
                                                    if (answer == null) return
                                                    pc.setLocalDescription(
                                                        object : SdpObserver {
                                                            override fun onSetSuccess() {
                                                                val out = JSONObject().apply {
                                                                    put("type", "webrtc-answer")
                                                                    put(
                                                                        "payload",
                                                                        JSONObject().apply {
                                                                            put("type", "answer")
                                                                            put("sdp", answer.description)
                                                                        },
                                                                    )
                                                                }
                                                                webSocket.send(out.toString())
                                                            }
                                                            override fun onSetFailure(p0: String?) {}
                                                            override fun onCreateSuccess(p0: SessionDescription?) {}
                                                            override fun onCreateFailure(p0: String?) {}
                                                        },
                                                        answer,
                                                    )
                                                }
                                                override fun onCreateFailure(p0: String?) {}
                                                override fun onSetSuccess() {}
                                                override fun onSetFailure(p0: String?) {}
                                            },
                                            MediaConstraints(),
                                        )
                                    }
                                    override fun onSetFailure(p0: String?) {}
                                    override fun onCreateSuccess(p0: SessionDescription?) {}
                                    override fun onCreateFailure(p0: String?) {}
                                },
                                remoteDesc,
                            )
                        }

                        "webrtc-ice-candidate" -> {
                            val cand = payload?.optString("candidate").orEmpty()
                            val mid = payload?.optString("sdpMid").orEmpty()
                            val idx = payload?.optInt("sdpMLineIndex", 0) ?: 0
                            if (cand.isNotBlank()) {
                                val ice = IceCandidate(mid, idx, cand)
                                val pc = pcRef.value
                                if (pc != null && pc.remoteDescription != null) {
                                    pc.addIceCandidate(ice)
                                } else {
                                    pendingCandidates.add(ice)
                                }
                            }
                        }

                        "media-state" -> {
                            mainHandler.post {
                                doctorMicOn = payload?.optBoolean("mic", true) ?: true
                                doctorCamOn = payload?.optBoolean("cam", true) ?: true
                            }
                        }

                        "chat-message" -> {
                            val msgText = payload?.optString("text").orEmpty()
                            val msgTime = payload?.optString("time").orEmpty()
                            val msgId = payload?.optString("id").orEmpty().ifBlank { "${System.currentTimeMillis()}" }
                            if (msgText.isNotBlank()) {
                                mainHandler.post {
                                    chatMessages.add(
                                        InCallChatMessage(
                                            id = msgId,
                                            fromDoctor = root.optString("fromRole") == "doctor",
                                            text = msgText,
                                            time = msgTime,
                                        ),
                                    )
                                }
                            }
                        }

                        "peer-left" -> {
                            mainHandler.post {
                                isDoctorPresent = false
                                isConnected = false
                                statusText = "Dr. Sudheer stepped out of the room"
                            }
                        }

                        "call-ended" -> {
                            mainHandler.post {
                                onDismiss()
                            }
                        }
                    }
                }

                override fun onFailure(webSocket: WebSocket, t: Throwable, response: Response?) {
                    mainHandler.post {
                        statusText = "Connection issue • Check network"
                    }
                }
            },
        )
        wsRef.value = ws

        onDispose {
            runCatching { ws.close(1000, "Left room") }
            runCatching { pcRef.value?.close() }
            runCatching { capturer?.stopCapture() }
            runCatching { capturer?.dispose() }
            runCatching { surfaceHelper.dispose() }
            runCatching { videoSource.dispose() }
            runCatching { audioSource.dispose() }
            runCatching { localRenderer.release() }
            runCatching { remoteRenderer.release() }
            runCatching { eglBase.release() }
            val am = context.getSystemService(Context.AUDIO_SERVICE) as? AudioManager
            am?.mode = AudioManager.MODE_NORMAL
        }
    }

    val pulseTransition = rememberInfiniteTransition(label = "waitingPulse")
    val pulseScale by pulseTransition.animateFloat(
        initialValue = 0.96f,
        targetValue = 1.06f,
        animationSpec = infiniteRepeatable(tween(1200), RepeatMode.Reverse),
        label = "pulse",
    )

    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF0A1615)),
    ) {
        // Remote Doctor Video Stage
        AndroidView(
            factory = { remoteRenderer },
            modifier = Modifier.fillMaxSize(),
        )

        // Waiting Room Overlay while Doctor is not connected
        if (!isConnected || !doctorCamOn) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .background(
                        Brush.verticalGradient(
                            colors = listOf(Color(0xFF0E2523), Color(0xFF091716)),
                        ),
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(16.dp),
                    modifier = Modifier.padding(32.dp),
                ) {
                    Box(
                        modifier = Modifier
                            .size(116.dp)
                            .scale(pulseScale)
                            .clip(CircleShape)
                            .border(2.dp, MintAccent.copy(alpha = 0.65f), CircleShape),
                    ) {
                        Image(
                            painter = painterResource(id = R.drawable.doctor_profile),
                            contentDescription = "Dr. Kanugula Sudheer",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize(),
                        )
                    }
                    Text(
                        text = "Dr. Kanugula Sudheer",
                        color = SurfaceWhite,
                        fontSize = 21.sp,
                        fontWeight = FontWeight.Bold,
                    )
                    Text(
                        text = "MD (General Medicine), FIAMS",
                        color = MintAccent,
                        fontSize = 13.sp,
                        fontWeight = FontWeight.Medium,
                    )
                    Surface(
                        shape = RoundedCornerShape(50),
                        color = Color.White.copy(alpha = 0.1f),
                        border = BorderStroke(1.dp, MintAccent.copy(alpha = 0.25f)),
                    ) {
                        Text(
                            text = if (isConnected && !doctorCamOn) "Doctor's camera is off" else statusText,
                            color = SurfaceWhite,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.SemiBold,
                            modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp),
                        )
                    }
                }
            }
        }

        // Top Glossy Status Header Pill
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .statusBarsPadding()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Surface(
                shape = RoundedCornerShape(50),
                color = Color(0xAA0C1D1B),
                border = BorderStroke(1.dp, Color.White.copy(alpha = 0.16f)),
            ) {
                Row(
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Icons.Rounded.Lock, contentDescription = null, tint = MintAccent, modifier = Modifier.size(14.dp))
                    Column {
                        Text(
                            text = "Dr. Kanugula Sudheer",
                            color = SurfaceWhite,
                            fontSize = 13.sp,
                            fontWeight = FontWeight.Bold,
                        )
                        Text(
                            text = if (isConnected) {
                                val m = callSeconds / 60
                                val s = callSeconds % 60
                                "${session.bookingRef} • %02d:%02d".format(m, s)
                            } else {
                                "${session.bookingRef} • ${session.timeSlot}"
                            },
                            color = MintAccent,
                            fontSize = 11.sp,
                        )
                    }
                }
            }

            if (isConnected && !doctorMicOn) {
                Surface(
                    shape = RoundedCornerShape(50),
                    color = DangerRose.copy(alpha = 0.85f),
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        Icon(Icons.Rounded.MicOff, contentDescription = null, tint = SurfaceWhite, modifier = Modifier.size(13.dp))
                        Text("Muted", color = SurfaceWhite, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Floating Local Self-Video PiP Card (Bottom-Right above controls)
        Surface(
            shape = RoundedCornerShape(18.dp),
            color = Color(0xFF102523),
            border = BorderStroke(1.5.dp, Color.White.copy(alpha = 0.25f)),
            shadowElevation = 8.dp,
            modifier = Modifier
                .align(Alignment.BottomEnd)
                .navigationBarsPadding()
                .padding(end = 16.dp, bottom = 108.dp)
                .width(108.dp)
                .height(152.dp),
        ) {
            Box(modifier = Modifier.fillMaxSize()) {
                if (camEnabled) {
                    AndroidView(
                        factory = { localRenderer },
                        modifier = Modifier.fillMaxSize(),
                    )
                } else {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                        Icon(Icons.Rounded.VideocamOff, contentDescription = null, tint = Color.White.copy(alpha = 0.5f))
                    }
                }
                Text(
                    text = "You",
                    color = SurfaceWhite,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier
                        .align(Alignment.BottomStart)
                        .padding(6.dp)
                        .background(Color.Black.copy(alpha = 0.55f), RoundedCornerShape(6.dp))
                        .padding(horizontal = 6.dp, vertical = 2.dp),
                )
            }
        }

        // Bottom Floating Glossy Call Controls Dock
        Surface(
            shape = RoundedCornerShape(50),
            color = Color(0xCC112321),
            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.16f)),
            shadowElevation = 12.dp,
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .navigationBarsPadding()
                .padding(horizontal = 16.dp, vertical = 18.dp),
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                CallControlCircle(
                    icon = if (micEnabled) Icons.Rounded.Mic else Icons.Rounded.MicOff,
                    active = micEnabled,
                    onClick = {
                        val next = !micEnabled
                        micEnabled = next
                        localAudioTrackRef.value?.setEnabled(next)
                        wsRef.value?.send(
                            JSONObject().apply {
                                put("type", "media-state")
                                put("payload", JSONObject().apply { put("mic", next); put("cam", camEnabled) })
                            }.toString(),
                        )
                    },
                )

                CallControlCircle(
                    icon = if (camEnabled) Icons.Rounded.Videocam else Icons.Rounded.VideocamOff,
                    active = camEnabled,
                    onClick = {
                        val next = !camEnabled
                        camEnabled = next
                        localVideoTrackRef.value?.setEnabled(next)
                        wsRef.value?.send(
                            JSONObject().apply {
                                put("type", "media-state")
                                put("payload", JSONObject().apply { put("mic", micEnabled); put("cam", next) })
                            }.toString(),
                        )
                    },
                )

                CallControlCircle(
                    icon = Icons.Rounded.Cameraswitch,
                    active = true,
                    onClick = {
                        capturerRef.value?.switchCamera(null)
                    },
                )

                CallControlCircle(
                    icon = if (speakerOn) Icons.AutoMirrored.Rounded.VolumeUp else Icons.AutoMirrored.Rounded.VolumeOff,
                    active = speakerOn,
                    onClick = { speakerOn = !speakerOn },
                )

                CallControlCircle(
                    icon = Icons.AutoMirrored.Rounded.Chat,
                    active = true,
                    badgeCount = chatMessages.size,
                    onClick = { showChatSheet = true },
                )

                IconButton(
                    onClick = {
                        wsRef.value?.send(JSONObject().apply { put("type", "call-ended") }.toString())
                        onDismiss()
                    },
                    modifier = Modifier
                        .size(48.dp)
                        .clip(CircleShape)
                        .background(DangerRose),
                ) {
                    Icon(Icons.Rounded.CallEnd, contentDescription = "End Call", tint = SurfaceWhite)
                }
            }
        }
    }

    // Native In-Call Consultation Chat Sheet
    if (showChatSheet) {
        val c = ClinicTheme.colors
        ModalBottomSheet(
            onDismissRequest = { showChatSheet = false },
            sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
            containerColor = c.surface,
        ) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(420.dp)
                    .padding(horizontal = 16.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text("Consultation Chat", fontWeight = FontWeight.Bold, fontSize = 17.sp, color = c.textPrimary)
                    IconButton(onClick = { showChatSheet = false }) {
                        Icon(Icons.Rounded.Close, contentDescription = "Close", tint = c.textMuted)
                    }
                }

                LazyColumn(
                    modifier = Modifier.weight(1f),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    if (chatMessages.isEmpty()) {
                        item {
                            Text(
                                text = "Send notes or medicine questions directly to Dr. Kanugula Sudheer during the call.",
                                color = c.textMuted,
                                fontSize = 13.sp,
                                modifier = Modifier.padding(vertical = 24.dp),
                            )
                        }
                    } else {
                        items(chatMessages, key = { it.id }) { msg ->
                            Column(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalAlignment = if (msg.fromDoctor) Alignment.Start else Alignment.End,
                            ) {
                                Surface(
                                    shape = RoundedCornerShape(14.dp),
                                    color = if (msg.fromDoctor) c.elevated else c.primary,
                                ) {
                                    Column(modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp)) {
                                        Text(
                                            text = if (msg.fromDoctor) "Dr. Sudheer • ${msg.time}" else "$patientName • ${msg.time}",
                                            fontSize = 10.sp,
                                            color = if (msg.fromDoctor) c.textMuted else MintAccent,
                                        )
                                        Text(
                                            text = msg.text,
                                            fontSize = 13.sp,
                                            color = if (msg.fromDoctor) c.textPrimary else SurfaceWhite,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }

                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(bottom = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    OutlinedTextField(
                        value = chatInput,
                        onValueChange = { chatInput = it },
                        placeholder = { Text("Type a message...") },
                        singleLine = true,
                        shape = RoundedCornerShape(50),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = c.secondary,
                            unfocusedBorderColor = c.hairline,
                        ),
                        modifier = Modifier.weight(1f),
                    )
                    IconButton(
                        onClick = {
                            val txt = chatInput.trim()
                            if (txt.isNotEmpty()) {
                                val nowTime = SimpleDateFormat("hh:mm a", Locale.ENGLISH).format(Date())
                                val id = "${System.currentTimeMillis()}"
                                wsRef.value?.send(
                                    JSONObject().apply {
                                        put("type", "chat-message")
                                        put(
                                            "payload",
                                            JSONObject().apply {
                                                put("id", id)
                                                put("text", txt)
                                                put("time", nowTime)
                                            },
                                        )
                                    }.toString(),
                                )
                                chatMessages.add(InCallChatMessage(id = id, fromDoctor = false, text = txt, time = nowTime))
                                chatInput = ""
                            }
                        },
                        modifier = Modifier
                            .size(48.dp)
                            .clip(CircleShape)
                            .background(c.primary),
                    ) {
                        Icon(Icons.AutoMirrored.Rounded.Send, contentDescription = "Send", tint = SurfaceWhite)
                    }
                }
            }
        }
    }
}

@Composable
private fun CallControlCircle(
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    active: Boolean,
    badgeCount: Int = 0,
    onClick: () -> Unit,
) {
    Box {
        IconButton(
            onClick = onClick,
            modifier = Modifier
                .size(44.dp)
                .clip(CircleShape)
                .background(if (active) Color.White.copy(alpha = 0.14f) else DangerRose.copy(alpha = 0.85f)),
        ) {
            Icon(icon, contentDescription = null, tint = SurfaceWhite, modifier = Modifier.size(20.dp))
        }
        if (badgeCount > 0) {
            Box(
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(16.dp)
                    .clip(CircleShape)
                    .background(MintAccent),
                contentAlignment = Alignment.Center,
            ) {
                Text("$badgeCount", fontSize = 9.sp, fontWeight = FontWeight.Bold, color = Color(0xFF123C3A))
            }
        }
    }
}
