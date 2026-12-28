// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import androidx.compose.foundation.background
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.LocalThunderID

/** @param onThemeChange Called with whether the dark theme is on, at the start and on every change. */
@Composable
fun QuickstartApp(applicationId: String, onThemeChange: (Boolean) -> Unit) {
    // Follows the device until the user picks a theme.
    var chosenDark by rememberSaveable { mutableStateOf<Boolean?>(null) }
    val dark = chosenDark ?: isSystemInDarkTheme()
    val toggleTheme = { chosenDark = !dark }

    LaunchedEffect(dark) { onThemeChange(dark) }

    AcmeTheme(dark = dark) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(LocalAcmeColors.current.bg)
                .safeDrawingPadding(),
        ) {
            val thunder = LocalThunderID.current
            when {
                thunder.error != null && !thunder.isInitialized -> ErrorScreen(thunder.error!!, dark, toggleTheme)
                !thunder.isInitialized || thunder.isLoading -> LoadingScreen()
                thunder.error != null -> ErrorScreen(thunder.error!!, dark, toggleTheme)
                thunder.isSignedIn -> HomeScreen(dark = dark, onToggleTheme = toggleTheme)
                else -> AuthScreen(applicationId = applicationId, dark = dark, onToggleTheme = toggleTheme)
            }
        }
    }
}

@Composable
private fun LoadingScreen() {
    val colors = LocalAcmeColors.current
    Column(
        modifier = Modifier.fillMaxSize(),
        verticalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterVertically),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        CircularProgressIndicator(color = colors.ink)
        Text("Starting ThunderID…", color = colors.muted, fontSize = 15.sp)
    }
}

@Composable
private fun ErrorScreen(message: String, dark: Boolean, onToggleTheme: () -> Unit) {
    val colors = LocalAcmeColors.current
    Column(modifier = Modifier.fillMaxSize()) {
        AppHeader(dark = dark, onToggleTheme = onToggleTheme)
        Column(
            modifier = Modifier
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 32.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp),
        ) {
            PageTitle("Configuration needed")
            Text(
                text = "This quickstart can’t reach ThunderID yet. Check the values in config.properties, then build the app again.",
                color = colors.muted,
                fontSize = 17.sp,
                lineHeight = 26.sp,
            )
            CodeBlock(AnnotatedString(message))
        }
    }
}
