import AVFoundation
import SwiftUI

struct VideoCallSessionItem: Identifiable {
    let id = UUID()
    let roomCode: String
    let token: String
    let bookingRef: String
    let appointmentDate: String
    let timeSlot: String
}

private struct NativeChatEntry: Identifiable {
    let id: String
    let fromDoctor: Bool
    let text: String
    let time: String
}

struct VisitsView: View {
    @ObservedObject var viewModel: AppViewModel
    var onBookNew: () -> Void
    var onJoinVideo: (AppointmentRecord) -> Void

    @State private var selectedFilter = "Upcoming"

    private var filteredAppointments: [AppointmentRecord] {
        switch selectedFilter {
        case "Upcoming":
            return viewModel.appointments.filter { $0.status == "pending" || $0.status == "confirmed" }
        case "Past":
            return viewModel.appointments.filter { $0.status == "completed" || $0.status == "cancelled" || $0.status == "rejected" }
        default:
            return viewModel.appointments
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 16) {
                HStack {
                    VStack(alignment: .leading, spacing: 4) {
                        Text("APPOINTMENT HISTORY")
                            .font(.caption2.bold())
                            .tracking(1)
                            .foregroundStyle(ClinicTheme.secondary)
                        Text("My Visits")
                            .font(.title2.bold())
                            .foregroundStyle(ClinicTheme.textPrimary)
                    }
                    Spacer()
                    Button {
                        Task { await viewModel.refreshAppointments() }
                    } label: {
                        Image(systemName: "arrow.clockwise")
                            .foregroundStyle(ClinicTheme.textPrimary)
                            .frame(width: 38, height: 38)
                            .background(ClinicTheme.surface, in: Circle())
                            .overlay(Circle().stroke(ClinicTheme.hairline))
                    }
                }

                Picker("Filter", selection: $selectedFilter) {
                    Text("Upcoming").tag("Upcoming")
                    Text("Past").tag("Past")
                    Text("All").tag("All")
                }
                .pickerStyle(.segmented)

                if filteredAppointments.isEmpty {
                    VStack(spacing: 12) {
                        Image(systemName: "calendar.badge.clock")
                            .font(.system(size: 38))
                            .foregroundStyle(ClinicTheme.secondary)
                        Text("No visits in this view")
                            .font(.headline)
                            .foregroundStyle(ClinicTheme.textPrimary)
                        Text("Schedule an in-person clinic visit or online video consultation anytime.")
                            .font(.caption)
                            .foregroundStyle(ClinicTheme.textMuted)
                            .multilineTextAlignment(.center)
                        Button {
                            onBookNew()
                        } label: {
                            Text("Book Appointment")
                                .fontWeight(.bold)
                                .padding(.horizontal, 24)
                                .padding(.vertical, 12)
                                .background(ClinicTheme.primary, in: Capsule())
                                .foregroundStyle(.white)
                        }
                    }
                    .frame(maxWidth: .infinity)
                    .padding(28)
                    .clinicCard(cornerRadius: 22)
                } else {
                    ForEach(filteredAppointments) { appt in
                        visitCard(appt)
                    }
                }
            }
            .padding(.horizontal, 20)
            .padding(.top, 20)
            .padding(.bottom, 110)
        }
        .background(ClinicTheme.background.ignoresSafeArea())
        .refreshable {
            await viewModel.refreshAppointments()
        }
    }

    private func visitCard(_ appt: AppointmentRecord) -> some View {
        let isOnline = appt.consultationType == "online_video"
        let canJoin = isOnline && appt.status == "confirmed" && appt.videoRoomCode != nil && appt.videoPatientToken != nil
        let statusColor: Color = {
            switch appt.status {
            case "confirmed": return ClinicTheme.success
            case "pending": return ClinicTheme.warning
            case "cancelled", "rejected": return ClinicTheme.danger
            default: return ClinicTheme.textMuted
            }
        }()

        return VStack(alignment: .leading, spacing: 10) {
            HStack {
                Text(appt.bookingRef)
                    .font(.caption.bold().monospaced())
                    .foregroundStyle(ClinicTheme.secondary)
                Spacer()
                Text(appt.status.uppercased())
                    .font(.caption2.bold())
                    .foregroundStyle(statusColor)
                    .padding(.horizontal, 10)
                    .padding(.vertical, 4)
                    .background(statusColor.opacity(0.12), in: Capsule())
            }

            Label(
                isOnline ? "Online Video Consultation" : "In-Person Clinic Visit",
                systemImage: isOnline ? "video.fill" : "mappin.and.ellipse"
            )
            .font(.headline)
            .foregroundStyle(ClinicTheme.textPrimary)

            HStack(spacing: 14) {
                Label(appt.appointmentDate, systemImage: "calendar")
                Label(appt.timeSlot, systemImage: "clock")
            }
            .font(.caption)
            .foregroundStyle(ClinicTheme.textMuted)

            if !appt.reason.isEmpty {
                Text(appt.reason)
                    .font(.caption)
                    .foregroundStyle(ClinicTheme.textPrimary.opacity(0.85))
            }

            if canJoin || appt.status == "pending" || appt.status == "confirmed" {
                HStack(spacing: 10) {
                    if canJoin {
                        Button {
                            onJoinVideo(appt)
                        } label: {
                            Label("Join In-App Video", systemImage: "video.fill")
                                .font(.caption.bold())
                                .frame(maxWidth: .infinity)
                                .frame(height: 42)
                                .background(ClinicTheme.primary, in: Capsule())
                                .foregroundStyle(.white)
                        }
                    }

                    if appt.status == "pending" || appt.status == "confirmed" {
                        Button {
                            Task { await viewModel.cancelAppointment(appt.bookingRef) }
                        } label: {
                            Text("Cancel")
                                .font(.caption.bold())
                                .padding(.horizontal, 18)
                                .frame(height: 42)
                                .frame(maxWidth: canJoin ? nil : .infinity)
                                .foregroundStyle(ClinicTheme.danger)
                                .overlay(Capsule().stroke(ClinicTheme.danger.opacity(0.4)))
                        }
                    }
                }
                .padding(.top, 2)
            }
        }
        .padding(16)
        .clinicCard(cornerRadius: 22)
    }
}

struct NativeVideoCallSheet: View {
    let session: VideoCallSessionItem
    let patientName: String
    @Environment(\.dismiss) private var dismiss

    @State private var micEnabled = true
    @State private var camEnabled = true
    @State private var speakerOn = true
    @State private var useFrontCamera = true
    @State private var showChat = false
    @State private var statusText = "Waiting Room • Waiting for Dr. Sudheer"
    @State private var chatInput = ""
    @State private var chatMessages: [NativeChatEntry] = []
    @State private var wsTask: URLSessionWebSocketTask?

    var body: some View {
        ZStack {
            LinearGradient(
                colors: [Color(hex: 0x0E2523), Color(hex: 0x091716)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            // Waiting Room / Physician Stage
            VStack(spacing: 16) {
                DoctorPortraitImage()
                    .frame(width: 112, height: 112)
                    .clipShape(Circle())
                    .overlay(Circle().stroke(ClinicTheme.mintAccent.opacity(0.65), lineWidth: 2))

                Text("Dr. Kanugula Sudheer")
                    .font(.title3.bold())
                    .foregroundStyle(.white)
                Text("MD (General Medicine), FIAMS")
                    .font(.caption.weight(.medium))
                    .foregroundStyle(ClinicTheme.mintAccent)
                Text(statusText)
                    .font(.caption.bold())
                    .foregroundStyle(.white)
                    .padding(.horizontal, 16)
                    .padding(.vertical, 8)
                    .background(.white.opacity(0.12), in: Capsule())
            }

            // Top Glossy Status Pill
            VStack {
                HStack {
                    HStack(spacing: 8) {
                        Image(systemName: "lock.fill")
                            .font(.caption)
                            .foregroundStyle(ClinicTheme.mintAccent)
                        VStack(alignment: .leading, spacing: 1) {
                            Text("Dr. Kanugula Sudheer")
                                .font(.caption.bold())
                                .foregroundStyle(.white)
                            Text("\(session.bookingRef) • \(session.timeSlot)")
                                .font(.caption2)
                                .foregroundStyle(ClinicTheme.mintAccent)
                        }
                    }
                    .padding(.horizontal, 14)
                    .padding(.vertical, 8)
                    .background(.ultraThinMaterial, in: Capsule())

                    Spacer()
                }
                .padding(.horizontal, 16)
                .padding(.top, 12)

                Spacer()

                // Local Camera Preview PiP
                HStack {
                    Spacer()
                    ZStack(alignment: .bottomLeading) {
                        if camEnabled {
                            NativeCameraPreview(useFrontCamera: useFrontCamera)
                        } else {
                            Color(hex: 0x102523)
                            Image(systemName: "video.slash.fill")
                                .foregroundStyle(.white.opacity(0.5))
                        }
                        Text("You")
                            .font(.caption2.bold())
                            .foregroundStyle(.white)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(.black.opacity(0.55), in: RoundedRectangle(cornerRadius: 6))
                            .padding(6)
                    }
                    .frame(width: 108, height: 150)
                    .clipShape(RoundedRectangle(cornerRadius: 18))
                    .overlay(RoundedRectangle(cornerRadius: 18).stroke(.white.opacity(0.25), lineWidth: 1.5))
                    .padding(.trailing, 16)
                    .padding(.bottom, 14)
                }

                // Glossy Floating Bottom Controls Dock
                HStack(spacing: 12) {
                    controlButton(micEnabled ? "mic.fill" : "mic.slash.fill", active: micEnabled) {
                        micEnabled.toggle()
                        sendSignal(type: "media-state", payload: ["mic": micEnabled, "cam": camEnabled])
                    }
                    controlButton(camEnabled ? "video.fill" : "video.slash.fill", active: camEnabled) {
                        camEnabled.toggle()
                        sendSignal(type: "media-state", payload: ["mic": micEnabled, "cam": camEnabled])
                    }
                    controlButton("camera.rotate.fill", active: true) {
                        useFrontCamera.toggle()
                    }
                    controlButton(speakerOn ? "speaker.wave.2.fill" : "speaker.slash.fill", active: speakerOn) {
                        speakerOn.toggle()
                    }
                    controlButton("bubble.left.and.bubble.right.fill", active: true) {
                        showChat = true
                    }
                    Button {
                        sendSignal(type: "call-ended", payload: [:])
                        wsTask?.cancel(with: .normalClosure, reason: nil)
                        dismiss()
                    } label: {
                        Image(systemName: "phone.down.fill")
                            .foregroundStyle(.white)
                            .frame(width: 48, height: 48)
                            .background(ClinicTheme.danger, in: Circle())
                    }
                }
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
                .background(.ultraThinMaterial, in: Capsule())
                .overlay(Capsule().stroke(.white.opacity(0.18), lineWidth: 1))
                .padding(.bottom, 20)
            }
        }
        .onAppear { connectSignaling() }
        .onDisappear { wsTask?.cancel(with: .normalClosure, reason: nil) }
        .sheet(isPresented: $showChat) {
            NavigationStack {
                VStack {
                    ScrollView {
                        VStack(spacing: 8) {
                            ForEach(chatMessages) { msg in
                                HStack {
                                    if !msg.fromDoctor { Spacer() }
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(msg.fromDoctor ? "Dr. Sudheer • \(msg.time)" : "\(patientName) • \(msg.time)")
                                            .font(.caption2)
                                            .foregroundStyle(msg.fromDoctor ? ClinicTheme.textMuted : ClinicTheme.mintAccent)
                                        Text(msg.text)
                                            .font(.subheadline)
                                            .foregroundStyle(msg.fromDoctor ? ClinicTheme.textPrimary : .white)
                                    }
                                    .padding(10)
                                    .background(msg.fromDoctor ? ClinicTheme.elevated : ClinicTheme.primary, in: RoundedRectangle(cornerRadius: 14))
                                    if msg.fromDoctor { Spacer() }
                                }
                            }
                        }
                        .padding(16)
                    }
                    HStack(spacing: 8) {
                        TextField("Type a message...", text: $chatInput)
                            .padding(12)
                            .background(ClinicTheme.elevated, in: Capsule())
                        Button {
                            let txt = chatInput.trimmingCharacters(in: .whitespaces)
                            guard !txt.isEmpty else { return }
                            let df = DateFormatter()
                            df.dateFormat = "hh:mm a"
                            let t = df.string(from: Date())
                            let id = "\(Int(Date().timeIntervalSince1970 * 1000))"
                            sendSignal(type: "chat-message", payload: ["id": id, "text": txt, "time": t])
                            chatMessages.append(NativeChatEntry(id: id, fromDoctor: false, text: txt, time: t))
                            chatInput = ""
                        } label: {
                            Image(systemName: "paperplane.fill")
                                .foregroundStyle(.white)
                                .frame(width: 44, height: 44)
                                .background(ClinicTheme.primary, in: Circle())
                        }
                    }
                    .padding(14)
                }
                .navigationTitle("Consultation Chat")
                .navigationBarTitleDisplayMode(.inline)
            }
        }
    }

    private func controlButton(_ icon: String, active: Bool, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Image(systemName: icon)
                .foregroundStyle(.white)
                .frame(width: 44, height: 44)
                .background(active ? .white.opacity(0.16) : ClinicTheme.danger.opacity(0.85), in: Circle())
        }
    }

    private func connectSignaling() {
        guard let url = APIClient.shared.videoWsURL(roomCode: session.roomCode, token: session.token) else { return }
        let task = URLSession.shared.webSocketTask(with: url)
        wsTask = task
        task.resume()
        listen(task)
    }

    private func listen(_ task: URLSessionWebSocketTask) {
        task.receive { result in
            if case let .success(msg) = result,
               case let .string(raw) = msg,
               let data = raw.data(using: .utf8),
               let obj = try? JSONSerialization.jsonObject(with: data) as? [String: Any],
               let type = obj["type"] as? String {
                let payload = obj["payload"] as? [String: Any]
                DispatchQueue.main.async {
                    if type == "room-state", let peers = payload?["peers"] as? [[String: Any]] {
                        let docHere = peers.contains { ($0["role"] as? String) == "doctor" }
                        statusText = docHere ? "Dr. Sudheer joined the room" : "Waiting Room • Waiting for Dr. Sudheer"
                    } else if type == "chat-message", let txt = payload?["text"] as? String {
                        let time = (payload?["time"] as? String) ?? ""
                        let id = (payload?["id"] as? String) ?? UUID().uuidString
                        chatMessages.append(NativeChatEntry(id: id, fromDoctor: (obj["fromRole"] as? String) == "doctor", text: txt, time: time))
                    } else if type == "call-ended" {
                        dismiss()
                    }
                }
                listen(task)
            }
        }
    }

    private func sendSignal(type: String, payload: [String: Any]) {
        guard let data = try? JSONSerialization.data(withJSONObject: ["type": type, "payload": payload]),
              let raw = String(data: data, encoding: .utf8) else { return }
        wsTask?.send(.string(raw)) { _ in }
    }
}

private struct NativeCameraPreview: UIViewRepresentable {
    let useFrontCamera: Bool

    func makeUIView(context: Context) -> CameraPreviewUIView {
        let v = CameraPreviewUIView()
        v.configure(front: useFrontCamera)
        return v
    }

    func updateUIView(_ uiView: CameraPreviewUIView, context: Context) {
        uiView.configure(front: useFrontCamera)
    }

    final class CameraPreviewUIView: UIView {
        private var session: AVCaptureSession?
        private var previewLayer: AVCaptureVideoPreviewLayer?
        private var currentFront: Bool?

        func configure(front: Bool) {
            if currentFront == front && session != nil { return }
            currentFront = front
            session?.stopRunning()

            let s = AVCaptureSession()
            s.sessionPreset = .medium
            let pos: AVCaptureDevice.Position = front ? .front : .back
            if let device = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: pos),
               let input = try? AVCaptureDeviceInput(device: device),
               s.canAddInput(input) {
                s.addInput(input)
            }
            let layer = AVCaptureVideoPreviewLayer(session: s)
            layer.videoGravity = .resizeAspectFill
            previewLayer?.removeFromSuperlayer()
            self.layer.addSublayer(layer)
            previewLayer = layer
            session = s
            DispatchQueue.global(qos: .userInitiated).async { s.startRunning() }
        }

        override func layoutSubviews() {
            super.layoutSubviews()
            previewLayer?.frame = bounds
        }
    }
}
