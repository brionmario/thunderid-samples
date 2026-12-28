// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import android.util.Base64
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.LocalThunderID
import kotlinx.coroutines.delay
import org.json.JSONArray
import org.json.JSONObject

private val JsonKey = Regex("\"(?:[^\"\\\\]|\\\\.)*\"(?=: )")

@Composable
fun TokenDebugScreen() {
    val thunder = LocalThunderID.current
    var token by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        token = runCatching { thunder.client.getAccessToken() }.getOrNull()
    }

    val payload = remember(token) { token?.let(::decodeJwtPayload) }
    val details = listOf(
        "Issuer" to payload?.optString("iss"),
        "Audience" to payload?.audience(),
        "Scopes" to payload?.optString("scope"),
    ).filterNot { (_, value) -> value.isNullOrEmpty() }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .verticalScroll(rememberScrollState())
            .padding(start = 24.dp, end = 24.dp, top = 24.dp, bottom = 20.dp),
        verticalArrangement = Arrangement.spacedBy(20.dp),
    ) {
        PageTitle("Token debug")

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                SectionLabel("Access token", modifier = Modifier.weight(1f))
                CopyButton(token)
            }
            CodeBlock(highlightToken(token ?: "Loading…"))
        }

        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            SectionLabel("JWT payload")
            // org.json escapes slashes, which makes every URL in the payload hard to read.
            CodeBlock(highlightJson(payload?.toString(2)?.replace("\\/", "/") ?: "…"))
        }

        if (details.isNotEmpty()) {
            Column {
                details.forEachIndexed { index, (label, value) ->
                    Rule(strong = index == 0)
                    DetailRow(label = label, value = value.orEmpty(), mono = true)
                }
                Rule()
            }
        }
    }
}

@Composable
private fun CopyButton(value: String?) {
    val clipboardManager = LocalClipboardManager.current
    var copied by remember { mutableStateOf(false) }

    LaunchedEffect(copied) {
        if (copied) {
            delay(1500)
            copied = false
        }
    }

    SecondaryButton(
        onClick = {
            if (value != null) {
                clipboardManager.setText(AnnotatedString(value))
                copied = true
            }
        },
    ) {
        val label = if (copied) "Copied" else "Copy"
        Text(
            text = label,
            modifier = Modifier.semantics { contentDescription = "$label access token" },
            fontSize = 14.sp,
            fontWeight = FontWeight.SemiBold,
        )
    }
}

/** Colors the header, payload and signature of a JWT. An opaque token is returned as it is. */
@Composable
private fun highlightToken(token: String): AnnotatedString {
    val colors = LocalAcmeColors.current
    val parts = token.split(".")
    if (parts.size != 3) return AnnotatedString(token)
    return buildAnnotatedString {
        parts.zip(listOf(colors.bad, colors.link, colors.ok)).forEachIndexed { index, (part, color) ->
            if (index > 0) append(".")
            withStyle(SpanStyle(color = color)) { append(part) }
        }
    }
}

@Composable
private fun highlightJson(json: String): AnnotatedString {
    val keyStyle = SpanStyle(color = LocalAcmeColors.current.link)
    return buildAnnotatedString {
        append(json)
        JsonKey.findAll(json).forEach { addStyle(keyStyle, it.range.first, it.range.last + 1) }
    }
}

private fun decodeJwtPayload(token: String): JSONObject? =
    runCatching {
        val parts = token.split(".")
        require(parts.size == 3)
        JSONObject(String(Base64.decode(parts[1], Base64.URL_SAFE)))
    }.getOrNull()

/** The `aud` claim is one string or a list of them. */
private fun JSONObject.audience(): String? =
    when (val aud = opt("aud")) {
        is JSONArray -> (0 until aud.length()).joinToString(", ") { aud.optString(it) }
        else -> aud?.toString()
    }
