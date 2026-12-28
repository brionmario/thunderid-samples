// Copyright 2026 The ThunderID Authors
// SPDX-License-Identifier: Apache-2.0

package dev.thunderid.quickstart

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.DarkMode
import androidx.compose.material.icons.outlined.LightMode
import androidx.compose.material3.Button
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.TextUnit
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import dev.thunderid.compose.components.auth.buttons.SignOutButton

private val ButtonShape = RoundedCornerShape(8.dp)

@Composable
fun AppHeader(dark: Boolean, onToggleTheme: () -> Unit, account: @Composable () -> Unit = {}) {
    val colors = LocalAcmeColors.current
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 64.dp)
            .padding(horizontal = 20.dp),
        horizontalArrangement = Arrangement.spacedBy(12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        BrandMark()
        Text("ACME Quickstart", modifier = Modifier.weight(1f), color = colors.ink, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
        ThemeToggle(dark = dark, onToggle = onToggleTheme)
        account()
    }
}

@Composable
private fun BrandMark() {
    val colors = LocalAcmeColors.current
    Box(
        modifier = Modifier
            .size(28.dp)
            .background(colors.ink, RoundedCornerShape(6.dp))
            .clearAndSetSemantics {},
        contentAlignment = Alignment.Center,
    ) {
        FixedFontScale { Text("A", color = colors.bg, fontSize = 16.sp, lineHeight = 16.sp, fontWeight = FontWeight.Bold) }
    }
}

/** Ignores the device's font size setting, for letters inside a mark of a fixed size. */
@Composable
fun FixedFontScale(content: @Composable () -> Unit) {
    val density = Density(LocalDensity.current.density, fontScale = 1f)
    CompositionLocalProvider(LocalDensity provides density, content = content)
}

@Composable
fun ThemeToggle(dark: Boolean, onToggle: () -> Unit) {
    IconButton(onClick = onToggle) {
        Icon(
            imageVector = if (dark) Icons.Outlined.LightMode else Icons.Outlined.DarkMode,
            contentDescription = if (dark) "Switch to light theme" else "Switch to dark theme",
            modifier = Modifier.size(20.dp),
            tint = LocalAcmeColors.current.ink,
        )
    }
}

@Composable
fun PageTitle(text: String, modifier: Modifier = Modifier, fontSize: TextUnit = 40.sp) {
    Text(
        text = text,
        modifier = modifier.semantics { heading() },
        color = LocalAcmeColors.current.ink,
        fontSize = fontSize,
        fontWeight = FontWeight.Bold,
        letterSpacing = (-0.045).em,
        lineHeight = 1.05.em,
    )
}

@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Text(
        text = text,
        modifier = modifier.semantics { heading() },
        color = LocalAcmeColors.current.muted,
        fontSize = 13.sp,
        fontWeight = FontWeight.Medium,
        lineHeight = 20.sp,
    )
}

/** A thin horizontal rule. The first rule of a list is [strong]. */
@Composable
fun Rule(modifier: Modifier = Modifier, strong: Boolean = false) {
    val colors = LocalAcmeColors.current
    HorizontalDivider(modifier = modifier, color = if (strong) colors.ink else colors.line)
}

/** A label at the start of the line and its value at the end. */
@Composable
fun DetailRow(label: String, value: String, mono: Boolean = false, valueColor: Color = LocalAcmeColors.current.ink) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 14.dp)
            .semantics(mergeDescendants = true) {},
        horizontalArrangement = Arrangement.spacedBy(24.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, color = LocalAcmeColors.current.muted, fontSize = 15.sp, lineHeight = 22.sp)
        Text(
            text = value,
            modifier = Modifier.weight(1f),
            color = valueColor,
            fontFamily = if (mono) FontFamily.Monospace else null,
            fontSize = if (mono) 13.sp else 15.sp,
            fontWeight = if (mono) null else FontWeight.SemiBold,
            lineHeight = 22.sp,
            textAlign = TextAlign.End,
        )
    }
}

@Composable
fun CodeBlock(text: AnnotatedString) {
    val colors = LocalAcmeColors.current
    Text(
        text = text,
        modifier = Modifier
            .fillMaxWidth()
            .background(colors.soft, ButtonShape)
            .padding(horizontal = 20.dp, vertical = 16.dp),
        color = colors.ink,
        fontFamily = FontFamily.Monospace,
        fontSize = 13.sp,
        lineHeight = 21.sp,
    )
}

@Composable
fun PrimaryButton(onClick: () -> Unit, modifier: Modifier = Modifier, content: @Composable RowScope.() -> Unit) {
    Button(onClick = onClick, modifier = modifier.heightIn(min = 52.dp), shape = ButtonShape, content = content)
}

@Composable
fun SecondaryButton(
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    contentPadding: PaddingValues = PaddingValues(horizontal = 16.dp),
    content: @Composable RowScope.() -> Unit,
) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.heightIn(min = 44.dp),
        shape = ButtonShape,
        border = BorderStroke(1.dp, LocalAcmeColors.current.edge),
        contentPadding = contentPadding,
        content = content,
    )
}

/** The SDK's sign-out button. Its label is always black, so it is tinted to stay readable in the dark theme. */
@Composable
fun AcmeSignOutButton(modifier: Modifier = Modifier, color: Color = LocalAcmeColors.current.ink) {
    SignOutButton(modifier = modifier.tint(color))
}

private fun Modifier.tint(color: Color): Modifier =
    drawWithContent {
        val paint = Paint().apply { colorFilter = ColorFilter.tint(color) }
        drawIntoCanvas { canvas ->
            canvas.saveLayer(Rect(0f, 0f, size.width, size.height), paint)
            drawContent()
            canvas.restore()
        }
    }
