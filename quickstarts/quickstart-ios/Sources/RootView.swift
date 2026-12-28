// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

import SwiftUI
import ThunderIDSwiftUI

struct RootView: View {
    @EnvironmentObject private var state: ThunderIDState
    @AppStorage(AppTheme.storageKey) private var theme = AppTheme.system
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        content
            .frame(maxWidth: .infinity, maxHeight: .infinity)
            .background(colorScheme.background.ignoresSafeArea())
            .preferredColorScheme(theme.colorScheme)
    }

    @ViewBuilder
    private var content: some View {
        if !state.isInitialized || state.isLoading {
            VStack(spacing: 12) {
                ProgressView()
                Text("Loading\u{2026}")
                    .textStyle(15)
                    .foregroundColor(colorScheme.muted)
            }
        } else if let error = state.error {
            ConfigNotice(error: error)
        } else if state.isSignedIn {
            HomeView()
        } else {
            AuthView()
        }
    }
}

private struct ConfigNotice: View {
    let error: String
    @Environment(\.colorScheme) private var colorScheme

    var body: some View {
        VStack(spacing: 0) {
            AppHeader(title: "ACME") { ThemeToggle() }
            Page(spacing: 20) {
                Text("Check your setup.")
                    .titleStyle(44)
                    .foregroundColor(colorScheme.ink)
                Text("The app could not start with the values in Sources/Config.plist.")
                    .textStyle(17)
                    .foregroundColor(colorScheme.muted)
                Text(error)
                    .monoStyle()
                    .foregroundColor(colorScheme.negative)
            }
        }
    }
}
