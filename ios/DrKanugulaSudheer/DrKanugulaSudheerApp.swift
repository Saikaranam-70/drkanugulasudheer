import SwiftUI

@main
struct DrKanugulaSudheerApp: App {
    @StateObject private var viewModel = AppViewModel()
    @AppStorage("ks_theme_pref") private var themePrefRaw: String = ThemePreference.system.rawValue

    private var activeScheme: ColorScheme? {
        ThemePreference(rawValue: themePrefRaw)?.colorScheme
    }

    var body: some Scene {
        WindowGroup {
            RootContainerView(viewModel: viewModel)
                .preferredColorScheme(activeScheme)
        }
    }
}

struct RootContainerView: View {
    @ObservedObject var viewModel: AppViewModel
    @State private var selectedTab = 0
    @State private var selectedArticle: HealthArticle?
    @State private var activeVideoSession: VideoCallSessionItem?

    private var hasUpcoming: Bool {
        viewModel.appointments.contains { $0.status == "confirmed" || $0.status == "pending" }
    }

    private var initials: String {
        let parts = (viewModel.patient?.fullName ?? "P").split(separator: " ")
        let joined = parts.prefix(2).compactMap { $0.first?.uppercased() }.joined()
        return joined.isEmpty ? "P" : joined
    }

    var body: some View {
        switch viewModel.authStage {
        case .checkingSession:
            ZStack {
                ClinicTheme.background.ignoresSafeArea()
                ProgressView().tint(ClinicTheme.secondary)
            }

        case .welcome:
            WelcomeView(viewModel: viewModel)

        case .emailInput:
            EmailInputView(viewModel: viewModel)

        case .otpVerify:
            OtpVerifyView(viewModel: viewModel)

        case .personalDetails:
            PersonalDetailsView(viewModel: viewModel)

        case .authenticated:
            ZStack(alignment: .bottom) {
                Group {
                    switch selectedTab {
                    case 0:
                        HomeView(
                            viewModel: viewModel,
                            onSelectTab: { selectedTab = $0 },
                            onOpenArticle: { art in
                                selectedArticle = art
                                selectedTab = 3
                            },
                            onJoinVideo: { roomCode, token in
                                if let appt = viewModel.appointments.first(where: { $0.videoRoomCode == roomCode }) {
                                    activeVideoSession = VideoCallSessionItem(
                                        roomCode: roomCode,
                                        token: token,
                                        bookingRef: appt.bookingRef,
                                        appointmentDate: appt.appointmentDate,
                                        timeSlot: appt.timeSlot
                                    )
                                }
                            }
                        )
                    case 1:
                        BookAppointmentView(
                            viewModel: viewModel,
                            onViewVisits: { selectedTab = 2 }
                        )
                    case 2:
                        VisitsView(
                            viewModel: viewModel,
                            onBookNew: { selectedTab = 1 },
                            onJoinVideo: { appt in
                                if let rc = appt.videoRoomCode, let tk = appt.videoPatientToken {
                                    activeVideoSession = VideoCallSessionItem(
                                        roomCode: rc,
                                        token: tk,
                                        bookingRef: appt.bookingRef,
                                        appointmentDate: appt.appointmentDate,
                                        timeSlot: appt.timeSlot
                                    )
                                }
                            }
                        )
                    case 3:
                        HealthView(viewModel: viewModel, selectedArticle: $selectedArticle)
                    default:
                        ProfileView(viewModel: viewModel)
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)

                // Floating Glossy Pill Bottom Navbar
                FloatingGlossyTabBar(
                    selectedTab: $selectedTab,
                    hasUpcoming: hasUpcoming,
                    initials: initials
                )
                .padding(.horizontal, 20)
                .padding(.bottom, 10)
            }
            .background(ClinicTheme.background.ignoresSafeArea())
            .fullScreenCover(item: $activeVideoSession) { session in
                NativeVideoCallSheet(
                    session: session,
                    patientName: viewModel.patient?.fullName ?? "Patient"
                )
            }
        }
    }
}

private struct FloatingGlossyTabBar: View {
    @Binding var selectedTab: Int
    let hasUpcoming: Bool
    let initials: String

    private let items: [(Int, String)] = [
        (0, "house.fill"),
        (1, "calendar"),
        (2, "list.bullet.clipboard"),
        (3, "heart.fill"),
    ]

    var body: some View {
        HStack {
            ForEach(items, id: \.0) { idx, icon in
                let isSelected = selectedTab == idx
                Button {
                    selectedTab = idx
                } label: {
                    ZStack(alignment: .topTrailing) {
                        Image(systemName: icon)
                            .font(.system(size: 19, weight: .semibold))
                            .foregroundStyle(isSelected ? .white : ClinicTheme.textMuted)
                            .frame(width: 46, height: 46)
                            .background(isSelected ? ClinicTheme.primary : .clear, in: Circle())

                        if idx == 2 && hasUpcoming {
                            Circle()
                                .fill(isSelected ? ClinicTheme.mintAccent : ClinicTheme.danger)
                                .frame(width: 7, height: 7)
                                .offset(x: -8, y: 8)
                        }
                    }
                }
                .frame(maxWidth: .infinity)
            }

            // Profile Initials Pill
            let profileSelected = selectedTab == 4
            Button {
                selectedTab = 4
            } label: {
                Text(initials)
                    .font(.system(size: 11, weight: .heavy))
                    .foregroundStyle(profileSelected ? Color(hex: 0x123C3A) : ClinicTheme.primary)
                    .frame(width: 28, height: 28)
                    .background(profileSelected ? ClinicTheme.mintAccent : ClinicTheme.mintSoft, in: Circle())
                    .frame(width: 46, height: 46)
                    .background(profileSelected ? ClinicTheme.primary : .clear, in: Circle())
            }
            .frame(maxWidth: .infinity)
        }
        .padding(.horizontal, 12)
        .frame(height: 64)
        .background(.ultraThinMaterial, in: Capsule())
        .overlay(Capsule().stroke(ClinicTheme.hairline, lineWidth: 1))
        .shadow(color: Color.black.opacity(0.14), radius: 16, x: 0, y: 8)
    }
}
