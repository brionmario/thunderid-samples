// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Text
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.components.auth.SignIn
import dev.thunderid.compose.components.auth.SignUp

private val afterSignIn = listOf(
    "Home" to "Your name and session.",
    "Token debug" to "The token and its claims.",
    "Account" to "Profile and password.",
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AuthScreen(applicationId: String, dark: Boolean, onToggleTheme: () -> Unit) {
    val colors = LocalAcmeColors.current
    var showSheet by remember { mutableStateOf<String?>(null) }

    Column(modifier = Modifier.fillMaxSize()) {
        AppHeader(dark = dark, onToggleTheme = onToggleTheme)

        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 24.dp, vertical = 32.dp),
            verticalArrangement = Arrangement.spacedBy(20.dp),
        ) {
            PageTitle("You’re signed out.", fontSize = 48.sp)
            Text(
                text = "Sign in, and this app shows your profile, your session, and the tokens behind them.",
                color = colors.muted,
                fontSize = 17.sp,
                lineHeight = 26.sp,
            )
            Column(modifier = Modifier.padding(top = 12.dp)) {
                afterSignIn.forEachIndexed { index, (title, body) ->
                    Rule(strong = index == 0)
                    PreviewRow(title = title, body = body)
                }
                Rule()
            }
        }

        Column(
            modifier = Modifier.padding(start = 24.dp, end = 24.dp, top = 12.dp, bottom = 20.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            PrimaryButton(onClick = { showSheet = "login" }, modifier = Modifier.fillMaxWidth()) {
                Text("Sign in", fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            }
            Spacer(Modifier.height(12.dp))
            SecondaryButton(
                onClick = { showSheet = "signup" },
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 52.dp),
            ) {
                Text("Get started", fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
            }
            Spacer(Modifier.height(14.dp))
            Text(
                text = BuildConfig.THUNDERID_BASE_URL,
                color = colors.muted,
                fontFamily = FontFamily.Monospace,
                fontSize = 13.sp,
                textAlign = TextAlign.Center,
            )
        }
    }

    // Bottom sheets
    if (showSheet != null) {
        val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
        ModalBottomSheet(
            onDismissRequest = { showSheet = null },
            sheetState = sheetState,
            containerColor = colors.bg,
            contentColor = colors.ink,
            tonalElevation = 0.dp,
        ) {
            // The form loads from the server while the sheet slides in. When it arrives just as that
            // animation ends, the sheet stays at the height of its empty content, so move it up again.
            var contentHeight by remember { mutableStateOf(0) }
            LaunchedEffect(contentHeight) {
                if (contentHeight > 0) sheetState.expand()
            }

            Box(modifier = Modifier.onSizeChanged { contentHeight = it.height }) {
                when (showSheet) {
                    "login" -> LoginSheetContent(applicationId = applicationId)
                    "signup" -> SignUpSheetContent(onComplete = { showSheet = null })
                }
            }
        }
    }
}

@Composable
private fun PreviewRow(title: String, body: String) {
    val colors = LocalAcmeColors.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 14.dp)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        Text(title, modifier = Modifier.weight(1f), color = colors.ink, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, lineHeight = 22.sp)
        Text(body, modifier = Modifier.weight(2f), color = colors.muted, fontSize = 15.sp, lineHeight = 22.sp)
    }
}

@Composable
private fun LoginSheetContent(applicationId: String) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(bottom = 32.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        // The flow's own components (fetched by `SignIn`) already include a HEADING_1
        // title. Adding a sheet title here would duplicate it, unlike SignUp below
        // which has no server-rendered heading of its own.
        SignIn(applicationId = applicationId, modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp))
    }
}

@Composable
private fun SignUpSheetContent(onComplete: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .verticalScroll(rememberScrollState())
            .padding(bottom = 32.dp),
    ) {
        PageTitle("Create account", modifier = Modifier.padding(horizontal = 24.dp), fontSize = 28.sp)
        Spacer(Modifier.height(12.dp))
        // Registration finishes without establishing a session, so the app stays on AuthScreen and
        // this sheet is not torn down with it the way the sign-in sheet is (a successful sign-in
        // swaps the whole screen for HomeScreen). Without closing it here the completed flow
        // leaves an empty sheet covering the app.
        SignUp(
            modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp),
            onComplete = onComplete,
        )
    }
}
