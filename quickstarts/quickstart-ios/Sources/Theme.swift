// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI

// MARK: - Colors

extension Color {
    init(hex: UInt32) {
        self.init(
            .sRGB,
            red: Double(hex >> 16 & 0xFF) / 255,
            green: Double(hex >> 8 & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255
        )
    }
}

extension ColorScheme {
    var background: Color { self == .dark ? Color(hex: 0x0F0F11) : Color(hex: 0xFFFFFF) }
    var ink: Color { self == .dark ? Color(hex: 0xF4F4F5) : Color(hex: 0x111113) }
    var muted: Color { self == .dark ? Color(hex: 0xA0A0A8) : Color(hex: 0x63636B) }
    var line: Color { self == .dark ? Color(hex: 0x2A2A2E) : Color(hex: 0xE3E3E6) }
    var edge: Color { self == .dark ? Color(hex: 0x7C7C86) : Color(hex: 0x85858E) }
    var link: Color { self == .dark ? Color(hex: 0x8AA4FF) : Color(hex: 0x2F5BFF) }
    var soft: Color { self == .dark ? Color(hex: 0x1A1A1D) : Color(hex: 0xF6F6F7) }
    var positive: Color { self == .dark ? Color(hex: 0x5FD39A) : Color(hex: 0x0A7A4B) }
    var negative: Color { self == .dark ? Color(hex: 0xFF8A80) : Color(hex: 0xC22A1F) }
}

// MARK: - Theme preference

/// The theme the user picked with the toggle. Until they pick one, the app follows the system.
enum AppTheme: String {
    case system, light, dark

    static let storageKey = "app_theme"

    var colorScheme: ColorScheme? {
        switch self {
        case .system: return nil
        case .light: return .light
        case .dark: return .dark
        }
    }
}

// MARK: - Type

/// A fixed design size that still grows with Dynamic Type.
private struct ScaledFont: ViewModifier {
    @ScaledMetric private var size: CGFloat
    private let weight: Font.Weight
    private let design: Font.Design
    private let tracking: CGFloat

    init(size: CGFloat, weight: Font.Weight, design: Font.Design, tracking: CGFloat, relativeTo style: Font.TextStyle) {
        _size = ScaledMetric(wrappedValue: size, relativeTo: style)
        self.weight = weight
        self.design = design
        self.tracking = tracking
    }

    func body(content: Content) -> some View {
        content
            .font(.system(size: size, weight: weight, design: design))
            .tracking(size * tracking)
    }
}

extension View {
    func textStyle(_ size: CGFloat, _ weight: Font.Weight = .regular) -> some View {
        modifier(ScaledFont(size: size, weight: weight, design: .default, tracking: 0, relativeTo: .body))
    }

    func monoStyle(_ size: CGFloat = 13) -> some View {
        modifier(ScaledFont(size: size, weight: .regular, design: .monospaced, tracking: 0, relativeTo: .footnote))
    }

    /// Stops growing before the longest word no longer fits on a phone.
    func titleStyle(_ size: CGFloat) -> some View {
        modifier(ScaledFont(size: size, weight: .bold, design: .default, tracking: -0.035, relativeTo: .largeTitle))
            .dynamicTypeSize(...DynamicTypeSize.accessibility2)
            .accessibilityAddTraits(.isHeader)
    }

    func statStyle() -> some View {
        modifier(ScaledFont(size: 28, weight: .semibold, design: .default, tracking: -0.03, relativeTo: .title))
            .monospacedDigit()
    }
}

// MARK: - Buttons

struct BlockButtonStyle: ButtonStyle {
    enum Kind {
        case primary, secondary
    }

    let kind: Kind
    @Environment(\.colorScheme) private var colorScheme

    func makeBody(configuration: Configuration) -> some View {
        let shape = RoundedRectangle(cornerRadius: 8)
        configuration.label
            .textStyle(16, .semibold)
            .foregroundColor(kind == .primary ? colorScheme.background : colorScheme.ink)
            .frame(maxWidth: .infinity, minHeight: 52)
            .background(kind == .primary ? colorScheme.ink : .clear)
            .clipShape(shape)
            .overlay(shape.strokeBorder(kind == .primary ? colorScheme.ink : colorScheme.edge, lineWidth: 1))
            .contentShape(shape)
            .opacity(configuration.isPressed ? 0.7 : 1)
    }
}

extension ButtonStyle where Self == BlockButtonStyle {
    static var primaryBlock: BlockButtonStyle { BlockButtonStyle(kind: .primary) }
    static var secondaryBlock: BlockButtonStyle { BlockButtonStyle(kind: .secondary) }
}
