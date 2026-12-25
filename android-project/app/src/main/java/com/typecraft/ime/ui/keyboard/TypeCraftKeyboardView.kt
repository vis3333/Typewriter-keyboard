package com.typecraft.ime.ui.keyboard

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.automirrored.filled.KeyboardReturn
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.ContentPaste
import androidx.compose.material.icons.filled.KeyboardCapslock
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.typecraft.ime.audio.KeyAudioKind
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.data.ThemeId
import com.typecraft.ime.model.ClipboardEntry
import com.typecraft.ime.model.EnterActionType
import com.typecraft.ime.model.KeyboardLayout
import com.typecraft.ime.model.KeyboardLayouts
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.theme.KeyboardThemes

private enum class ToolbarDrawer { NONE, THEMES, CLIPBOARD }

@Composable
fun TypeCraftKeyboardView(
    settings: KeyboardSettings,
    shiftMode: ShiftMode,
    enterActionType: EnterActionType,
    wpm: Int,
    clipboardItems: List<ClipboardEntry>,
    onKeyFeedback: (KeyAudioKind) -> Unit,
    onCommitText: (String) -> Unit,
    onShiftTap: () -> Unit,
    onBackspacePress: () -> Unit,
    onStartContinuousBackspace: () -> Unit,
    onStopContinuousBackspace: () -> Unit,
    onSpaceTap: () -> Unit,
    onCursorScrub: (Int) -> Unit,
    onEnterPress: () -> Unit,
    onSelectTheme: (String) -> Unit,
    onToggleMute: () -> Unit,
    onClearClipboard: () -> Unit,
) {
    val theme = KeyboardThemes.forSkinId(settings.skinId)
    val keyHeight = settings.keyHeightDp.dp
    var layout by remember { mutableStateOf(KeyboardLayout.QWERTY) }
    var drawer by remember { mutableStateOf(ToolbarDrawer.NONE) }
    var isScrubbing by remember { mutableStateOf(false) }

    val rows = when (layout) {
        KeyboardLayout.QWERTY -> KeyboardLayouts.qwertyRows
        KeyboardLayout.SYMBOLS -> KeyboardLayouts.symbolRows
        KeyboardLayout.EXTENDED -> KeyboardLayouts.extendedRows
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .background(theme.deckBg)
            .navigationBarsPadding(),
    ) {
        // Integrated Top Toolbar
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(44.dp)
                .background(theme.toolbarBg)
                .padding(horizontal = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                IconButton(
                    onClick = { drawer = if (drawer == ToolbarDrawer.THEMES) ToolbarDrawer.NONE else ToolbarDrawer.THEMES },
                    modifier = Modifier.size(40.dp),
                ) {
                    Icon(
                        imageVector = Icons.Default.Palette,
                        contentDescription = "Themes",
                        tint = if (drawer == ToolbarDrawer.THEMES) theme.accentFace else theme.toolbarText,
                        modifier = Modifier.size(20.dp),
                    )
                }
                IconButton(
                    onClick = { drawer = if (drawer == ToolbarDrawer.CLIPBOARD) ToolbarDrawer.NONE else ToolbarDrawer.CLIPBOARD },
                    modifier = Modifier.size(40.dp),
                ) {
                    Icon(
                        imageVector = Icons.Default.ContentPaste,
                        contentDescription = "Clipboard history",
                        tint = if (drawer == ToolbarDrawer.CLIPBOARD) theme.accentFace else theme.toolbarText,
                        modifier = Modifier.size(20.dp),
                    )
                }
                IconButton(
                    onClick = onToggleMute,
                    modifier = Modifier.size(40.dp),
                ) {
                    Icon(
                        imageVector = if (settings.soundEnabled) Icons.Default.VolumeUp else Icons.Default.VolumeOff,
                        contentDescription = "Toggle key sounds",
                        tint = if (settings.soundEnabled) theme.toolbarText else theme.toolbarMuted,
                        modifier = Modifier.size(20.dp),
                    )
                }
            }

            Text(
                text = "$wpm WPM",
                color = theme.toolbarMuted,
                fontSize = 12.sp,
                fontFamily = FontFamily.Monospace,
                fontWeight = FontWeight.Medium,
                modifier = Modifier.padding(end = 8.dp),
            )
        }

        HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)

        // Expandable 54-Skin Horizontal Switcher
        if (drawer == ToolbarDrawer.THEMES) {
            LazyRow(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(theme.toolbarBg)
                    .padding(horizontal = 8.dp, vertical = 8.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                items(KeyboardThemes.all, key = { it.id }) { option ->
                    val selected = option.id == settings.skinId
                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(option.deckBg)
                            .border(
                                width = if (selected) 2.dp else 1.dp,
                                color = if (selected) option.accentFace else option.deckBorder,
                                shape = RoundedCornerShape(8.dp),
                            )
                            .clickable {
                                onSelectTheme(option.id)
                                onKeyFeedback(KeyAudioKind.LETTER)
                            }
                            .padding(horizontal = 10.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Text(
                            text = option.name,
                            color = option.toolbarText,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Medium,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Box(
                            modifier = Modifier
                                .size(10.dp)
                                .clip(CircleShape)
                                .background(option.accentFace)
                        )
                    }
                }
            }
            HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
        }

        // Expandable Clipboard Drawer (last 10 items)
        if (drawer == ToolbarDrawer.CLIPBOARD) {
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(theme.toolbarBg)
                    .padding(horizontal = 10.dp, vertical = 8.dp),
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(
                        text = "Clipboard (${clipboardItems.size}/10)",
                        color = theme.toolbarMuted,
                        fontSize = 11.sp,
                    )
                    if (clipboardItems.isNotEmpty()) {
                        Text(
                            text = "Clear",
                            color = theme.toolbarText,
                            fontSize = 11.sp,
                            modifier = Modifier.clickable { onClearClipboard() },
                        )
                    }
                }
                Spacer(Modifier.height(6.dp))
                if (clipboardItems.isEmpty()) {
                    Text(
                        text = "Copied snippets appear here automatically.",
                        color = theme.toolbarMuted,
                        fontSize = 12.sp,
                        modifier = Modifier.padding(vertical = 8.dp),
                    )
                } else {
                    LazyColumn(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(max = 132.dp),
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        items(clipboardItems, key = { it.id }) { clip ->
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(theme.keyFace)
                                    .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                    .clickable {
                                        onKeyFeedback(KeyAudioKind.LETTER)
                                        onCommitText(clip.text)
                                        drawer = ToolbarDrawer.NONE
                                    }
                                    .padding(horizontal = 10.dp, vertical = 8.dp),
                            ) {
                                Text(
                                    text = clip.text,
                                    color = theme.keyText,
                                    fontSize = 12.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                        }
                    }
                }
            }
            HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
        }

        // Main Keycap Rows
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 5.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(6.dp),
        ) {
        // Dedicated Number Row (1-0) on QWERTY layout
        if (layout == KeyboardLayout.QWERTY) {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0").forEach { num ->
                    androidx.compose.runtime.key("num-$num") {
                        MechanicalKeycap(
                            label = num,
                            theme = theme,
                            keyHeight = (keyHeight * 0.78f).coerceAtLeast(34.dp),
                            showPopup = settings.showKeyPopup,
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = { override -> onCommitText(override ?: num) },
                        )
                    }
                }
            }
        }

            // Row 1
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                rows[0].forEach { raw ->
                    val display = if (layout == KeyboardLayout.QWERTY && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                    val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                        if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                    }
                    androidx.compose.runtime.key("$layout-r1-$raw") {
                        MechanicalKeycap(
                            label = display,
                            theme = theme,
                            keyHeight = keyHeight,
                            alternates = alts,
                            showPopup = settings.showKeyPopup,
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = { override -> onCommitText(override ?: display) },
                        )
                    }
                }
            }

            // Row 2
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = if (layout == KeyboardLayout.QWERTY) 16.dp else 0.dp),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                rows[1].forEach { raw ->
                    val display = if (layout == KeyboardLayout.QWERTY && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                    val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                        if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                    }
                    MechanicalKeycap(
                        label = display,
                        theme = theme,
                        keyHeight = keyHeight,
                        alternates = alts,
                        showPopup = settings.showKeyPopup,
                        modifier = Modifier.weight(1f),
                        onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                        onTrigger = { override -> onCommitText(override ?: display) },
                    )
                }
            }

            // Row 3
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                if (layout == KeyboardLayout.QWERTY) {
                    MechanicalKeycap(
                        label = "",
                        popupText = null,
                        theme = theme,
                        keyHeight = keyHeight,
                        variant = if (shiftMode != ShiftMode.NORMAL) KeyVariant.ACCENT else KeyVariant.MODIFIER,
                        activeState = shiftMode != ShiftMode.NORMAL,
                        showPopup = false,
                        modifier = Modifier.weight(1.45f),
                        onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                        onTrigger = { onShiftTap() },
                    ) {
                        val icon = if (shiftMode == ShiftMode.CAPS_LOCK) {
                            Icons.Default.KeyboardCapslock
                        } else {
                            Icons.Outlined.KeyboardArrowUp
                        }
                        Icon(
                            imageVector = icon,
                            contentDescription = "Shift",
                            tint = if (shiftMode != ShiftMode.NORMAL) theme.accentText else theme.modifierText,
                            modifier = Modifier.size(22.dp),
                        )
                    }
                } else {
                    MechanicalKeycap(
                        label = if (layout == KeyboardLayout.SYMBOLS) "=\\<" else "?123",
                        popupText = null,
                        theme = theme,
                        keyHeight = keyHeight,
                        variant = KeyVariant.MODIFIER,
                        showPopup = false,
                        modifier = Modifier.weight(1.45f),
                        onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                        onTrigger = {
                            layout = if (layout == KeyboardLayout.SYMBOLS) KeyboardLayout.EXTENDED else KeyboardLayout.SYMBOLS
                        },
                    )
                }

                rows[2].forEach { raw ->
                    val display = if (layout == KeyboardLayout.QWERTY && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                    val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                        if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                    }
                    MechanicalKeycap(
                        label = display,
                        theme = theme,
                        keyHeight = keyHeight,
                        alternates = alts,
                        showPopup = settings.showKeyPopup,
                        modifier = Modifier.weight(1f),
                        onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                        onTrigger = { override -> onCommitText(override ?: display) },
                    )
                }

                MechanicalKeycap(
                    label = "",
                    popupText = null,
                    theme = theme,
                    keyHeight = keyHeight,
                    variant = KeyVariant.MODIFIER,
                    showPopup = false,
                    modifier = Modifier.weight(1.45f),
                    onPressStart = { onKeyFeedback(KeyAudioKind.BACKSPACE) },
                    onTrigger = { onBackspacePress() },
                    onLongPressRepeatStart = onStartContinuousBackspace,
                    onLongPressRepeatEnd = onStopContinuousBackspace,
                ) {
                    Icon(
                        imageVector = Icons.AutoMirrored.Filled.Backspace,
                        contentDescription = "Backspace",
                        tint = theme.modifierText,
                        modifier = Modifier.size(20.dp),
                    )
                }
            }

            // Row 4: Mode switch, Comma, Spacebar (cursor scrubbing), Period, Dynamic Enter
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.spacedBy(5.dp),
            ) {
                MechanicalKeycap(
                    label = if (layout == KeyboardLayout.QWERTY) "?123" else "ABC",
                    popupText = null,
                    theme = theme,
                    keyHeight = keyHeight,
                    variant = KeyVariant.MODIFIER,
                    showPopup = false,
                    modifier = Modifier.weight(1.45f),
                    onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                    onTrigger = {
                        layout = if (layout == KeyboardLayout.QWERTY) KeyboardLayout.SYMBOLS else KeyboardLayout.QWERTY
                    },
                )

                MechanicalKeycap(
                    label = ",",
                    theme = theme,
                    keyHeight = keyHeight,
                    variant = KeyVariant.MODIFIER,
                    showPopup = settings.showKeyPopup,
                    modifier = Modifier.weight(1f),
                    onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                    onTrigger = { onCommitText(",") },
                )

                // Spacebar with horizontal cursor scrubbing
                val scrubThresholdPx = with(LocalDensity.current) { 12.dp.toPx() }
                var scrubAccum by remember { mutableFloatStateOf(0f) }

                Box(
                    modifier = Modifier
                        .weight(4.5f)
                        .height(keyHeight + 4.dp)
                        .pointerInput(Unit) {
                            detectHorizontalDragGestures(
                                onDragStart = {
                                    isScrubbing = true
                                    scrubAccum = 0f
                                },
                                onDragEnd = {
                                    isScrubbing = false
                                    scrubAccum = 0f
                                },
                                onDragCancel = {
                                    isScrubbing = false
                                    scrubAccum = 0f
                                },
                                onHorizontalDrag = { change, dragAmount ->
                                    change.consume()
                                    scrubAccum += dragAmount
                                    if (kotlin.math.abs(scrubAccum) >= scrubThresholdPx) {
                                        val steps = (scrubAccum / scrubThresholdPx).toInt()
                                        if (steps != 0) {
                                            scrubAccum -= steps * scrubThresholdPx
                                            onCursorScrub(steps)
                                        }
                                    }
                                },
                            )
                        }
                        .pointerInput(Unit) {
                            detectTapGestures(
                                onPress = {
                                    onKeyFeedback(KeyAudioKind.SPACE)
                                    tryAwaitRelease()
                                },
                                onTap = {
                                    if (!isScrubbing) onSpaceTap()
                                },
                            )
                        },
                ) {
                    Box(
                        modifier = Modifier
                            .align(Alignment.BottomCenter)
                            .fillMaxWidth()
                            .height(keyHeight)
                            .clip(RoundedCornerShape(9.dp))
                            .background(theme.keyBevel)
                    )
                    Box(
                        modifier = Modifier
                            .align(Alignment.TopCenter)
                            .fillMaxWidth()
                            .height(keyHeight)
                            .clip(RoundedCornerShape(9.dp))
                            .background(theme.keyFace)
                            .border(1.dp, if (isScrubbing) theme.accentFace else theme.keyBorder, RoundedCornerShape(9.dp)),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(
                            text = if (isScrubbing) "← Scrub cursor →" else "TypeCraft",
                            color = if (isScrubbing) theme.accentFace else theme.toolbarMuted,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.Medium,
                        )
                    }
                }

                MechanicalKeycap(
                    label = ".",
                    alternates = KeyboardLayouts.accentAlternates["."].orEmpty(),
                    theme = theme,
                    keyHeight = keyHeight,
                    variant = KeyVariant.MODIFIER,
                    showPopup = settings.showKeyPopup,
                    modifier = Modifier.weight(1f),
                    onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                    onTrigger = { override -> onCommitText(override ?: ".") },
                )

                MechanicalKeycap(
                    label = "",
                    popupText = null,
                    theme = theme,
                    keyHeight = keyHeight,
                    variant = KeyVariant.ACCENT,
                    showPopup = false,
                    modifier = Modifier.weight(1.65f),
                    onPressStart = { onKeyFeedback(KeyAudioKind.RETURN) },
                    onTrigger = { onEnterPress() },
                ) {
                    val enterIcon = when (enterActionType) {
                        EnterActionType.SEND -> Icons.AutoMirrored.Filled.Send
                        EnterActionType.SEARCH -> Icons.Default.Search
                        EnterActionType.DONE -> Icons.Default.Check
                        EnterActionType.NEXT -> Icons.AutoMirrored.Filled.ArrowForward
                        EnterActionType.NEWLINE -> Icons.AutoMirrored.Filled.KeyboardReturn
                    }
                    Icon(
                        imageVector = enterIcon,
                        contentDescription = enterActionType.name,
                        tint = theme.accentText,
                        modifier = Modifier.size(20.dp),
                    )
                }
            }
        }
    }
}
