import SwiftUI

enum ThemePreference: String, CaseIterable, Identifiable {
    case system = "SYSTEM"
    case light = "LIGHT"
    case dark = "DARK"

    var id: String { rawValue }

    var label: String {
        switch self {
        case .system: return "System"
        case .light: return "Light"
        case .dark: return "Dark"
        }
    }

    var colorScheme: ColorScheme? {
        switch self {
        case .system: return nil
        case .light: return .light
        case .dark: return .dark
        }
    }
}

enum ClinicTheme {
    static let primary = Color(light: 0x123C3A, dark: 0x218B80)
    static let secondary = Color(light: 0x1C7770, dark: 0x39B5A8)
    static let mintAccent = Color(hex: 0xB9E4D8)
    static let mintSoft = Color(light: 0xE6F4F0, dark: 0x1B3531)
    static let background = Color(light: 0xF5F8F7, dark: 0x0A1413)
    static let surface = Color(light: 0xFFFFFF, dark: 0x12211F)
    static let elevated = Color(light: 0xEBF3F0, dark: 0x192E2B)
    static let featuredCard = Color(light: 0x123C3A, dark: 0x153431)
    static let textPrimary = Color(light: 0x152928, dark: 0xEDF5F3)
    static let textMuted = Color(light: 0x607370, dark: 0x93ABA7)
    static let hairline = Color(
        uiColor: UIColor { traits in
            traits.userInterfaceStyle == .dark
                ? UIColor(red: 0.73, green: 0.89, blue: 0.85, alpha: 0.16)
                : UIColor(red: 0.07, green: 0.24, blue: 0.23, alpha: 0.11)
        }
    )
    static let success = Color(light: 0x16794C, dark: 0x34D399)
    static let warning = Color(light: 0xB45309, dark: 0xFBBF24)
    static let danger = Color(light: 0xBE123C, dark: 0xFB7185)
}

extension Color {
    init(hex: UInt, alpha: Double = 1.0) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255.0,
            green: Double((hex >> 8) & 0xFF) / 255.0,
            blue: Double(hex & 0xFF) / 255.0,
            opacity: alpha
        )
    }

    init(light: UInt, dark: UInt) {
        self.init(
            uiColor: UIColor { traits in
                let hex = traits.userInterfaceStyle == .dark ? dark : light
                return UIColor(
                    red: CGFloat((hex >> 16) & 0xFF) / 255.0,
                    green: CGFloat((hex >> 8) & 0xFF) / 255.0,
                    blue: CGFloat(hex & 0xFF) / 255.0,
                    alpha: 1.0
                )
            }
        )
    }
}

struct BrandMonogram: View {
    var size: CGFloat = 44
    var darkBackground: Bool = true

    var body: some View {
        ZStack {
            RoundedRectangle(cornerRadius: size * 0.25, style: .continuous)
                .fill(darkBackground ? Color(hex: 0x123C3A) : ClinicTheme.surface)
                .overlay(
                    RoundedRectangle(cornerRadius: size * 0.20, style: .continuous)
                        .stroke((darkBackground ? ClinicTheme.mintAccent : ClinicTheme.secondary).opacity(0.35), lineWidth: 1.2)
                        .padding(size * 0.07)
                )

            HStack(alignment: .top, spacing: 1) {
                Text("60")
                    .font(.system(size: size * 0.34, weight: .bold, design: .rounded))
                    .foregroundStyle(darkBackground ? .white : ClinicTheme.textPrimary)
                Text("+")
                    .font(.system(size: size * 0.24, weight: .heavy, design: .rounded))
                    .foregroundStyle(darkBackground ? ClinicTheme.mintAccent : ClinicTheme.secondary)
                    .offset(y: -size * 0.04)
            }
        }
        .frame(width: size, height: size)
    }
}

struct ClinicCardModifier: ViewModifier {
    var cornerRadius: CGFloat = 22

    func body(content: Content) -> some View {
        content
            .background(ClinicTheme.surface)
            .clipShape(RoundedRectangle(cornerRadius: cornerRadius, style: .continuous))
            .overlay(
                RoundedRectangle(cornerRadius: cornerRadius, style: .continuous)
                    .stroke(ClinicTheme.hairline, lineWidth: 1)
            )
            .shadow(color: Color.black.opacity(0.06), radius: 14, x: 0, y: 6)
    }
}

extension View {
    func clinicCard(cornerRadius: CGFloat = 22) -> some View {
        modifier(ClinicCardModifier(cornerRadius: cornerRadius))
    }
}
