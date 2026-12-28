// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

// MARK: - Header

struct AppHeader<Actions: View>: View {
    let title: String
    @ViewBuilder let actions: Actions
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 12) {
            Text("A")
                .font(.system(size: 16, weight: .bold))
                .foregroundColor(colorScheme.background)
                .frame(width: 28, height: 28)
                .background(colorScheme.ink)
                .clipShape(RoundedRectangle(cornerRadius: 6))
                .accessibilityHidden(true)
            Text(title)
                .textStyle(15, .semibold)
                .foregroundColor(colorScheme.ink)
                .lineLimit(1)
            Spacer(minLength: 0)
            actions
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .padding(.horizontal, 20)
        .frame(minHeight: 64)
    }
}

struct ThemeToggle: View {
    @AppStorage(AppTheme.storageKey) private var theme = AppTheme.system
    @Environment(\.colorScheme) private var colorScheme

    private var isDark: Bool { colorScheme == .dark }

    var body: some View {
        Button {
            theme = isDark ? .light : .dark
        } label: {
            Image(systemName: isDark ? "sun.max" : "moon")
                .font(.system(size: 18))
                .foregroundColor(colorScheme.ink)
                .frame(width: 44, height: 44)
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(isDark ? "Switch to light theme" : "Switch to dark theme")
    }
}

/// Changes the language of the SDK's components. The sample's own text is English only.
struct LanguageMenu: View {
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        BaseLanguageSwitcher { locales, activeLocale, select in
            if locales.count > 1 {
                Menu {
                    Picker("Language", selection: Binding(get: { activeLocale }, set: select)) {
                        ForEach(locales, id: \.self) { locale in
                            Text(name(of: locale)).tag(locale)
                        }
                    }
                } label: {
                    label(for: activeLocale)
                }
                .accessibilityLabel("Language")
                .accessibilityValue(name(of: activeLocale))
            }
        }
    }

    private func label(for locale: String) -> some View {
        HStack(spacing: 8) {
            Image(systemName: "globe")
            Text(languageName(of: locale))
                .lineLimit(1)
            Image(systemName: "chevron.down")
                .font(.system(size: 11, weight: .semibold))
        }
        .textStyle(14, .medium)
        .foregroundColor(colorScheme.ink)
        .padding(.horizontal, 12)
        .frame(minHeight: 40)
        .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(colorScheme.edge, lineWidth: 1))
        .padding(.vertical, 2)
        .contentShape(Rectangle())
    }

    private func name(of identifier: String) -> String {
        let locale = Locale(identifier: identifier)
        return (locale.localizedString(forIdentifier: identifier) ?? identifier).capitalized(with: locale)
    }

    private func languageName(of identifier: String) -> String {
        let locale = Locale(identifier: identifier)
        let code = String(identifier.prefix { $0 != "-" })
        return (locale.localizedString(forLanguageCode: code) ?? identifier).capitalized(with: locale)
    }
}

// MARK: - Rows

struct Rule: View {
    var strong = false
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        Rectangle()
            .fill(strong ? colorScheme.ink : colorScheme.line)
            .frame(height: 1)
            .accessibilityHidden(true)
    }
}

struct SectionLabel: View {
    let text: String
    @Environment(\.colorScheme) private var colorScheme

    init(_ text: String) {
        self.text = text
    }

    var body: some View {
        Text(text)
            .textStyle(13, .medium)
            .foregroundColor(colorScheme.muted)
            .accessibilityAddTraits(.isHeader)
    }
}

struct DetailRow: View {
    let label: String
    let value: String
    var isMonospaced = false
    var valueColor: Color?
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private var layout: AnyLayout {
        dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
            : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 24))
    }

    var body: some View {
        layout {
            Text(label)
                .textStyle(15)
                .foregroundColor(colorScheme.muted)
                .layoutPriority(1)
            if !dynamicTypeSize.isAccessibilitySize {
                Spacer(minLength: 0)
            }
            valueText
                .foregroundColor(valueColor ?? colorScheme.ink)
                .multilineTextAlignment(dynamicTypeSize.isAccessibilitySize ? .leading : .trailing)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 14)
        .accessibilityElement(children: .combine)
    }

    @ViewBuilder
    private var valueText: some View {
        if isMonospaced {
            Text(value).monoStyle()
        } else {
            Text(value).textStyle(15)
        }
    }
}

// MARK: - Code

struct CodeBlock: View {
    let text: AttributedString
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            Text(text)
                .monoStyle()
                .lineSpacing(4)
                .foregroundColor(colorScheme.ink)
                .textSelection(.enabled)
                .fixedSize()
                .padding(.horizontal, 20)
                .padding(.vertical, 16)
        }
        .background(colorScheme.soft)
        .clipShape(RoundedRectangle(cornerRadius: 8))
    }
}

struct CopyButton: View {
    let value: String
    let label: String
    @State private var isCopied = false
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        Button(action: copy) {
            Text(isCopied ? "Copied" : "Copy")
                .textStyle(14, .semibold)
                .foregroundColor(isCopied ? colorScheme.positive : colorScheme.ink)
                .padding(.horizontal, 16)
                .frame(minHeight: 44)
                .overlay(RoundedRectangle(cornerRadius: 8).strokeBorder(colorScheme.edge, lineWidth: 1))
                .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(isCopied ? "Copied \(label)" : "Copy \(label)")
        .task(id: isCopied) {
            guard isCopied else { return }
            try? await Task.sleep(nanoseconds: 2_000_000_000)
            isCopied = false
        }
    }

    private func copy() {
        #if canImport(UIKit)
        UIPasteboard.general.string = value
        #endif
        isCopied = true
    }
}

// MARK: - Page

/// The scrolling body of every signed-in screen.
struct Page<Content: View>: View {
    var spacing: CGFloat = 28
    @ViewBuilder let content: Content

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: spacing) {
                content
            }
            .frame(maxWidth: 640, alignment: .leading)
            .padding(.horizontal, 24)
            .padding(.top, 24)
            .padding(.bottom, 32)
            .frame(maxWidth: .infinity)
        }
    }
}
