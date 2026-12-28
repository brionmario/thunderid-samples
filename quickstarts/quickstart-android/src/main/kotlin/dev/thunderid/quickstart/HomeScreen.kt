// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.selectableGroup
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.LocalThunderID
import dev.thunderid.compose.components.account.UserAvatar
import kotlinx.coroutines.delay
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

private enum class Tab(val label: String) {
    Home("Home"),
    Token("Token debug"),
    Account("Account"),
}

private data class NextStep(val title: String, val body: String, val cta: String, val href: String)

private val nextSteps = listOf(
    NextStep(
        title = "Explore use cases",
        body = "Auth flows for web, mobile, APIs and agents.",
        cta = "Browse",
        href = "https://thunderid.dev/docs/next/use-cases/overview/",
    ),
    NextStep(
        title = "Learn about flows",
        body = "Authorization code, PKCE, client credentials and device flows.",
        cta = "Read guide",
        href = "https://thunderid.dev/docs/next/guides/flows/what-are-flows/",
    ),
    NextStep(
        title = "Style your experience",
        body = "Login UI, branding and email templates.",
        cta = "Design guide",
        href = "https://thunderid.dev/docs/next/guides/design/overview/",
    ),
    NextStep(
        title = "Explore SDK APIs",
        body = "Composables, state objects and configuration for Android.",
        cta = "Reference",
        href = "https://thunderid.dev/docs/next/sdks/android/overview/",
    ),
)

/** The signed-in app: a header, the selected tab, and the tab bar. */
@Composable
fun HomeScreen(dark: Boolean, onToggleTheme: () -> Unit) {
    var tab by rememberSaveable { mutableStateOf(Tab.Home) }

    BackHandler(enabled = tab != Tab.Home) { tab = Tab.Home }

    Column(modifier = Modifier.fillMaxSize()) {
        AppHeader(dark = dark, onToggleTheme = onToggleTheme) {
            FixedFontScale { UserAvatar(size = 32.dp) }
        }

        Box(modifier = Modifier.weight(1f)) {
            when (tab) {
                Tab.Home -> HomeTab(onManageAccount = { tab = Tab.Account })
                Tab.Token -> TokenDebugScreen()
                Tab.Account -> AccountScreen(dark = dark, onToggleTheme = onToggleTheme)
            }
        }

        TabBar(selected = tab, onSelect = { tab = it })
    }
}

@Composable
private fun TabBar(selected: Tab, onSelect: (Tab) -> Unit) {
    val colors = LocalAcmeColors.current
    Rule()
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .selectableGroup(),
    ) {
        Tab.entries.forEach { tab ->
            val isSelected = tab == selected
            Box(
                modifier = Modifier
                    .weight(1f)
                    .selectable(selected = isSelected, role = Role.Tab, onClick = { onSelect(tab) })
                    .drawBehind {
                        if (isSelected) drawRect(colors.ink, size = Size(size.width, 2.dp.toPx()))
                    }
                    .heightIn(min = 56.dp)
                    .padding(horizontal = 4.dp, vertical = 8.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(
                    text = tab.label,
                    color = if (isSelected) colors.ink else colors.muted,
                    fontSize = 14.sp,
                    fontWeight = if (isSelected) FontWeight.SemiBold else FontWeight.Medium,
                    lineHeight = 20.sp,
                    textAlign = TextAlign.Center,
                )
            }
        }
    }
}

@Composable
private fun HomeTab(onManageAccount: () -> Unit) {
    val colors = LocalAcmeColors.current
    val thunder = LocalThunderID.current
    val user = thunder.user
    val claims = user?.claims

    val givenName = (user?.get("given_name") as? String)?.takeIf { it.isNotBlank() }
    val familyName = (user?.get("family_name") as? String)?.takeIf { it.isNotBlank() }
    val greetingName = givenName
        ?: user?.email?.substringBefore("@")?.takeIf { it.isNotBlank() }
        ?: "there"
    val fullName = listOfNotNull(givenName, familyName).joinToString(" ")
    val signedInAs = user?.email ?: user?.username
    val organisationName = remember(user) {
        runCatching { thunder.client.getConfiguration().organizationHandle }
            .getOrNull()
            ?.takeIf { it.isNotBlank() }
            ?: "Default"
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 24.dp, end = 24.dp, top = 24.dp, bottom = 20.dp),
        verticalArrangement = Arrangement.spacedBy(28.dp),
    ) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            PageTitle(remember(greetingName) { greeting(greetingName) }, fontSize = 44.sp)
            if (signedInAs != null) {
                Text(signedInAs, color = colors.muted, fontFamily = FontFamily.Monospace, fontSize = 13.sp)
            }
            Text("Session active", color = colors.ok, fontSize = 15.sp, fontWeight = FontWeight.Medium)
        }

        SessionStats(
            authTime = claimAsEpochSeconds(claims, "auth_time"),
            exp = claimAsEpochSeconds(claims, "exp"),
        )

        Column {
            SectionLabel("Profile", modifier = Modifier.padding(bottom = 8.dp))
            Rule(strong = true)
            if (fullName.isNotEmpty()) {
                DetailRow(label = "Name", value = fullName)
                Rule()
            }
            DetailRow(label = "Organisation", value = organisationName)
            Rule()
            (user?.get("email_verified") as? Boolean)?.let { verified ->
                DetailRow(
                    label = "Email verified",
                    value = if (verified) "Yes" else "No",
                    valueColor = if (verified) colors.ok else colors.bad,
                )
                Rule()
            }
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable(role = Role.Button, onClick = onManageAccount)
                    .heightIn(min = 50.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Manage Account", modifier = Modifier.weight(1f), color = colors.ink, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                Text("›", modifier = Modifier.clearAndSetSemantics {}, color = colors.muted, fontSize = 20.sp)
            }
            Rule()
        }

        Column {
            SectionLabel("What’s next", modifier = Modifier.padding(bottom = 8.dp))
            nextSteps.forEachIndexed { index, step ->
                Rule(strong = index == 0)
                NextStepRow(step)
            }
            Rule()
        }

        AcmeSignOutButton(
            modifier = Modifier
                .fillMaxWidth()
                .border(BorderStroke(1.dp, colors.edge), RoundedCornerShape(8.dp))
                .heightIn(min = 52.dp),
        )
    }
}

@Composable
private fun SessionStats(authTime: Long?, exp: Long?) {
    var nowSeconds by remember { mutableStateOf(System.currentTimeMillis() / 1000) }
    LaunchedEffect(exp) {
        while (exp != null) {
            nowSeconds = System.currentTimeMillis() / 1000
            delay(1000)
        }
    }

    Column {
        Rule(strong = true)
        Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            Stat(label = "Signed in at", value = remember(authTime) { formatSignedInAt(authTime) }, modifier = Modifier.weight(1f))
            Stat(label = "Expires in", value = formatExpiresIn(exp, nowSeconds), modifier = Modifier.weight(1f))
        }
    }
}

@Composable
private fun Stat(label: String, value: String, modifier: Modifier = Modifier) {
    val colors = LocalAcmeColors.current
    Column(
        modifier = modifier
            .padding(top = 16.dp)
            .semantics(mergeDescendants = true) {},
    ) {
        Text(label, color = colors.muted, fontSize = 13.sp, fontWeight = FontWeight.Medium, lineHeight = 20.sp)
        Spacer(Modifier.height(6.dp))
        Text(value, color = colors.ink, fontSize = 28.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.03).em, lineHeight = 34.sp)
    }
}

@Composable
private fun NextStepRow(step: NextStep) {
    val colors = LocalAcmeColors.current
    val uriHandler = LocalUriHandler.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clickable(onClick = { uriHandler.openUri(step.href) })
            .padding(vertical = 16.dp),
        horizontalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(step.title, color = colors.ink, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, lineHeight = 22.sp)
            Text(step.body, color = colors.muted, fontSize = 15.sp, lineHeight = 22.sp)
        }
        Text(step.cta, color = colors.link, fontSize = 15.sp, lineHeight = 22.sp, textDecoration = TextDecoration.Underline)
    }
}

private fun greeting(name: String): String {
    val timeOfDay = when (Calendar.getInstance().get(Calendar.HOUR_OF_DAY)) {
        in 0..11 -> "morning"
        in 12..16 -> "afternoon"
        else -> "evening"
    }
    return "Good $timeOfDay, $name."
}

private fun claimAsEpochSeconds(claims: Map<String, Any>?, key: String): Long? {
    return when (val value = claims?.get(key)) {
        is Number -> value.toLong()
        is String -> value.toLongOrNull()
        else -> null
    }
}

private fun formatSignedInAt(authTimeSeconds: Long?): String {
    if (authTimeSeconds == null) return "…"
    val formatter = SimpleDateFormat("h:mm a", Locale.getDefault())
    return formatter.format(Date(authTimeSeconds * 1000))
}

private fun formatExpiresIn(expSeconds: Long?, nowSeconds: Long): String {
    if (expSeconds == null) return "…"
    val remaining = expSeconds - nowSeconds
    if (remaining <= 0) return "Expired"
    val minutes = remaining / 60
    val seconds = remaining % 60
    return if (remaining < 3600) {
        "${minutes}m ${seconds}s"
    } else {
        val hours = remaining / 3600
        val remMinutes = (remaining % 3600) / 60
        "${hours}h ${remMinutes}m"
    }
}
