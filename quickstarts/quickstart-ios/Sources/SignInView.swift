// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

// MARK: - AuthView (Landing Screen)

struct AuthView: View {
    private struct Preview {
        let title: String
        let body: String
    }

    private enum AuthSheet: String, Identifiable {
        case signIn, signUp

        var id: String { rawValue }
    }

    @EnvironmentObject private var state: ThunderIDState
    @Environment(\.colorScheme) private var colorScheme
    @State private var sheet: AuthSheet?

    private let previews = [
        Preview(title: "Home", body: "Your name and session."),
        Preview(title: "Token debug", body: "The token and its claims."),
        Preview(title: "Account", body: "Profile and password.")
    ]

    private var configuration: ThunderIDConfig? { try? state.client.getConfiguration() }

    var body: some View {
        VStack(spacing: 0) {
            AppHeader(title: "ACME") {
                HStack(spacing: 4) {
                    LanguageMenu()
                    ThemeToggle()
                }
            }
            Page(spacing: 20) {
                Text("You\u{2019}re signed out.")
                    .titleStyle(48)
                    .foregroundColor(colorScheme.ink)
                Text("Sign in, and this app shows your profile, your session, and the tokens behind them.")
                    .textStyle(17)
                    .foregroundColor(colorScheme.muted)
                previewList
                    .padding(.top, 12)
            }
            actions
        }
        .sheet(item: $sheet) { sheet in
            FlowSheet {
                switch sheet {
                case .signIn:
                    SignIn(applicationId: configuration?.applicationId ?? "")
                case .signUp:
                    // Sign-up creates the account without signing in, so it ends back on this screen.
                    SignUp(applicationId: configuration?.applicationId ?? "") { self.sheet = nil }
                }
            }
        }
    }

    private var previewList: some View {
        VStack(spacing: 0) {
            ForEach(Array(previews.enumerated()), id: \.offset) { index, preview in
                Rule(strong: index == 0)
                PreviewRow(title: preview.title, text: preview.body)
            }
            Rule()
        }
    }

    private var actions: some View {
        VStack(spacing: 12) {
            Button("Sign in") { sheet = .signIn }
                .buttonStyle(.primaryBlock)
            Button("Get started") { sheet = .signUp }
                .buttonStyle(.secondaryBlock)
            AppFooter(baseUrl: configuration?.baseUrl ?? "")
        }
        .dynamicTypeSize(...DynamicTypeSize.accessibility2)
        .frame(maxWidth: 640)
        .padding(.horizontal, 24)
        .padding(.top, 12)
        .padding(.bottom, 8)
    }
}

private struct PreviewRow: View {
    let title: String
    let text: String
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.dynamicTypeSize) private var dynamicTypeSize

    private var layout: AnyLayout {
        dynamicTypeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 4))
            : AnyLayout(HStackLayout(alignment: .firstTextBaseline, spacing: 24))
    }

    var body: some View {
        layout {
            Text(title)
                .textStyle(15, .semibold)
                .foregroundColor(colorScheme.ink)
                .frame(minWidth: 104, alignment: .leading)
            Text(text)
                .textStyle(15)
                .foregroundColor(colorScheme.muted)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .padding(.vertical, 14)
        .accessibilityElement(children: .combine)
    }
}

private struct AppFooter: View {
    private static let setupGuide = URL(
        string: "https://thunderid.dev/docs/next/getting-started/connect-your-application/ios/"
    )

    let baseUrl: String
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        HStack(spacing: 12) {
            HStack(spacing: 6) {
                Image(systemName: "swift")
                    .foregroundColor(Color(hex: 0xF05138))
                    .accessibilityHidden(true)
                Text("SwiftUI")
                    .foregroundColor(colorScheme.ink)
            }
            .textStyle(13, .medium)
            .fixedSize()
            Text(baseUrl)
                .monoStyle()
                .foregroundColor(colorScheme.muted)
                .lineLimit(1)
                .truncationMode(.middle)
                .frame(maxWidth: .infinity)
                .accessibilityLabel("Base URL \(baseUrl)")
            if let setupGuide = Self.setupGuide {
                Link(destination: setupGuide) {
                    Text("Setup guide")
                        .underline()
                        .textStyle(13)
                        .foregroundColor(colorScheme.link)
                        .frame(minHeight: 44)
                }
                .fixedSize()
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.xxLarge)
    }
}

// MARK: - Flow Sheet

/// Holds the SDK's `SignIn` or `SignUp`, which renders each step the server returns.
/// Its buttons put white text on the asset catalog's accent color, so in dark mode that color is a
/// mid gray and not the app's near-white ink.
private struct FlowSheet<Content: View>: View {
    @ViewBuilder let content: Content
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        ScrollView {
            content
                .padding(.horizontal, 24)
                .padding(.top, 32)
                .padding(.bottom, 24)
        }
        .frame(maxWidth: .infinity)
        .background(colorScheme.background.ignoresSafeArea())
        .presentationDetents([.medium, .large])
        .presentationDragIndicator(.visible)
    }
}
