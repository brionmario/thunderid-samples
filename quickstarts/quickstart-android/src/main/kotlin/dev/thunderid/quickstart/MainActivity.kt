// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import dev.thunderid.android.EncryptedStorageAdapter
import dev.thunderid.android.ThunderIDConfig
import dev.thunderid.android.api.auth.FederatedAuthSession
import dev.thunderid.compose.ThunderIDProvider

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        val attestationEnabled = BuildConfig.THUNDERID_ATTESTATION_ENABLED
        val integrityTokenProvider =
            PlayIntegrityTokenProvider(applicationContext, BuildConfig.THUNDERID_CLOUD_PROJECT_NUMBER)

        val config = ThunderIDConfig(
            baseUrl = BuildConfig.THUNDERID_BASE_URL,
            scopes = listOf("openid", "profile", "email"),
            applicationId = BuildConfig.THUNDERID_APPLICATION_ID.takeIf { it.isNotBlank() },
            attestationEnabled = attestationEnabled,
            attestationTokenProvider = if (attestationEnabled) integrityTokenProvider::requestToken else null,
            storage = EncryptedStorageAdapter(this),
            allowInsecureConnections = BuildConfig.DEBUG,
        )

        setContent {
            ThunderIDProvider(config = config) {
                QuickstartApp(applicationId = BuildConfig.THUNDERID_APPLICATION_ID, onThemeChange = ::styleSystemBars)
            }
        }
    }

    private fun styleSystemBars(dark: Boolean) {
        val style = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { dark }
        enableEdgeToEdge(statusBarStyle = style, navigationBarStyle = style)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        intent.data?.let(FederatedAuthSession::onRedirect)
    }

    override fun onResume() {
        super.onResume()
        // A callback arrives in onNewIntent before this runs, so a sign-in still pending here means
        // the user dismissed the browser.
        FederatedAuthSession.cancelIfPending()
    }
}
