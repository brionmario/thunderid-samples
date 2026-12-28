// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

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
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.components.account.ChangeCredential
import dev.thunderid.compose.components.account.UserProfile

@Composable
fun AccountScreen(dark: Boolean, onToggleTheme: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(top = 24.dp, bottom = 16.dp),
    ) {
        PageTitle("Account", modifier = Modifier.padding(horizontal = 24.dp))
        Spacer(Modifier.height(8.dp))

        // UserProfile and ChangeCredential load and save their own data. Both keep a 16dp margin
        // around themselves, so 8dp more lines them up with the rest of the page.
        UserProfile(modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp))
        SectionLabel("Security", modifier = Modifier.padding(start = 24.dp, end = 24.dp, top = 8.dp))
        ChangeCredential(modifier = Modifier.fillMaxWidth().padding(horizontal = 8.dp))

        Column(modifier = Modifier.padding(horizontal = 24.dp, vertical = 8.dp)) {
            Rule(strong = true)
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 56.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Theme", modifier = Modifier.weight(1f), color = LocalAcmeColors.current.ink, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                ThemeToggle(dark = dark, onToggle = onToggleTheme)
            }
            Rule()
            AcmeSignOutButton(modifier = Modifier.heightIn(min = 48.dp), color = LocalAcmeColors.current.bad)
            Rule()
        }
    }
}
