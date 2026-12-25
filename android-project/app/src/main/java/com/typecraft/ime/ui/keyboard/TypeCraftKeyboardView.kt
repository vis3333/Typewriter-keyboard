package com.typecraft.ime.ui.keyboard

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.KeyboardCapslock
import androidx.compose.material.icons.filled.PushPin
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.EmojiEmotions
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.Palette
import androidx.compose.material.icons.rounded.Settings
import androidx.compose.material.icons.rounded.VolumeOff
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.material3.VerticalDivider
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.typecraft.ime.audio.KeyAudioKind
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.model.ClipboardEntry
import com.typecraft.ime.model.DisplayMode
import com.typecraft.ime.model.EnterActionType
import com.typecraft.ime.model.KeyboardLayout
import com.typecraft.ime.model.KeyboardLayouts
import com.typecraft.ime.model.SettingsLongPressKey
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.model.SpaceLongPressAction
import com.typecraft.ime.nlp.WritingAssistEngine
import com.typecraft.ime.theme.KeyboardThemes

private enum class ToolbarDrawer { NONE, THEMES, CLIPBOARD, EMOJI, ASSIST, EDIT, SETTINGS }

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TypeCraftKeyboardView(
    settings: KeyboardSettings,
    shiftMode: ShiftMode,
    enterActionType: EnterActionType,
    wpm: Int,
    predictions: List<String> = emptyList(),
    clipboardItems: List<ClipboardEntry>,
    onKeyFeedback: (KeyAudioKind) -> Unit,
    onCommitText: (String) -> Unit,
    onPredictionSelected: (String) -> Unit = {},
    onTogglePredictions: () -> Unit = {},
    onToggleToolbarCollapsed: () -> Unit = {},
    onCycleSoundProfile: () -> Unit = {},
    onOpenAppSettings: () -> Unit = {},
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
    onTogglePinClipboard: (Long) -> Unit = {},
    onDeleteClipboard: (Long) -> Unit = {},
    onUpdateSetting: (String, Any) -> Unit = { _, _ -> },
    onApplyWritingAssist: (String) -> Unit = {},
    onSelectAll: () -> Unit = {},
    onCopy: () -> Unit = {},
    onCut: () -> Unit = {},
    onPaste: () -> Unit = {},
    onUndo: () -> Unit = {},
    onRedo: () -> Unit = {},
) {
    val theme = KeyboardThemes.forSkinId(settings.skinId)
    val keyHeight = if (settings.displayMode == "floating") {
        (settings.keyHeightDp * 0.88f).toInt().coerceAtLeast(40).dp
    } else {
        settings.keyHeightDp.dp
    }
    var layout by remember { mutableStateOf(KeyboardLayout.QWERTY) }
    var drawer by remember { mutableStateOf(ToolbarDrawer.NONE) }
    var isScrubbing by remember { mutableStateOf(false) }

    val rows = when (layout) {
        KeyboardLayout.QWERTY -> KeyboardLayouts.letterRowsFor(settings.layoutVariant)
        KeyboardLayout.SYMBOLS -> KeyboardLayouts.symbolRows
        KeyboardLayout.EXTENDED -> KeyboardLayouts.extendedRows
        KeyboardLayout.NUMPAD -> KeyboardLayouts.numpadRows
    }

    val widthFraction = when (settings.displayMode) {
        "one_hand_left", "one_hand_right" -> 0.84f
        "floating" -> 0.90f
        else -> 1f
    }

    val alignment = when (settings.displayMode) {
        "one_hand_left" -> Alignment.Start
        "one_hand_right" -> Alignment.End
        else -> Alignment.CenterHorizontally
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .navigationBarsPadding(),
        horizontalAlignment = alignment,
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth(widthFraction)
                .background(theme.deckBg),
        ) {
            // Collapsible 10.dp Drag-Handle Pill (shown when toolbar is hidden)
            AnimatedVisibility(
                visible = settings.toolbarCollapsed,
                enter = expandVertically(expandFrom = Alignment.Top) + fadeIn(),
                exit = shrinkVertically(shrinkTowards = Alignment.Top) + fadeOut(),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(10.dp)
                        .background(theme.toolbarBg)
                        .clickable { onToggleToolbarCollapsed() },
                    contentAlignment = Alignment.Center,
                ) {
                    Box(
                        modifier = Modifier
                            .width(42.dp)
                            .height(4.dp)
                            .clip(RoundedCornerShape(50))
                            .background(theme.toolbarMuted.copy(alpha = 0.55f)),
                    )
                }
            }

            // Sleek 42.dp Top Utility Bar with Live Predictions & Instant Toggle
            AnimatedVisibility(
                visible = !settings.toolbarCollapsed,
                enter = expandVertically(expandFrom = Alignment.Top) + fadeIn(),
                exit = shrinkVertically(shrinkTowards = Alignment.Top) + fadeOut(),
            ) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(42.dp)
                        .background(theme.toolbarBg)
                        .padding(horizontal = 4.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    // Far Left: Hide / Collapse Toolbar button
                    IconButton(
                        onClick = onToggleToolbarCollapsed,
                        modifier = Modifier.size(34.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.KeyboardArrowDown,
                            contentDescription = "Hide toolbar",
                            tint = theme.toolbarMuted,
                            modifier = Modifier.size(20.dp),
                        )
                    }

                    // Center: Live 3-slot Predictions OR Quick-Utility Buttons
                    AnimatedContent(
                        targetState = settings.showSuggestions,
                        transitionSpec = { fadeIn() togetherWith fadeOut() },
                        modifier = Modifier.weight(1f),
                        label = "toolbarCenterMode",
                    ) { predictionsEnabled ->
                        if (predictionsEnabled) {
                            if (settings.incognitoMode) {
                                Box(
                                    modifier = Modifier.fillMaxWidth().height(34.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = "Incognito · Predictions paused",
                                        color = theme.toolbarMuted,
                                        fontSize = 11.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            } else if (predictions.isEmpty()) {
                                Box(
                                    modifier = Modifier.fillMaxWidth().height(34.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = "Start typing for predictions",
                                        color = theme.toolbarMuted,
                                        fontSize = 11.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                    )
                                }
                            } else {
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .height(34.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    predictions.take(3).forEachIndexed { index, candidate ->
                                        val isPrimary = index == 1 || predictions.size == 1
                                        if (index > 0) {
                                            VerticalDivider(
                                                modifier = Modifier
                                                    .fillMaxHeight(0.55f)
                                                    .width(1.dp),
                                                color = theme.deckBorder.copy(alpha = 0.7f),
                                            )
                                        }
                                        Box(
                                            modifier = Modifier
                                                .weight(1f)
                                                .fillMaxHeight()
                                                .clip(RoundedCornerShape(6.dp))
                                                .clickable { onPredictionSelected(candidate) }
                                                .padding(horizontal = 6.dp),
                                            contentAlignment = Alignment.Center,
                                        ) {
                                            Text(
                                                text = candidate,
                                                color = if (isPrimary) theme.accentFace else theme.toolbarText,
                                                fontSize = if (isPrimary) 13.sp else 12.sp,
                                                fontWeight = if (isPrimary) FontWeight.SemiBold else FontWeight.Normal,
                                                maxLines = 1,
                                                overflow = TextOverflow.Ellipsis,
                                                textAlign = TextAlign.Center,
                                            )
                                        }
                                    }
                                }
                            }
                        } else {
                            // Predictions OFF -> Quick-utility controls
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceEvenly,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                // Sound Profile Switcher
                                IconButton(
                                    onClick = onCycleSoundProfile,
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = if (settings.soundEnabled) {
                                            Icons.Rounded.GraphicEq
                                        } else {
                                            Icons.Rounded.VolumeOff
                                        },
                                        contentDescription = "Cycle sound profile",
                                        tint = if (settings.soundEnabled) theme.toolbarText else theme.toolbarMuted,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }

                                // Theme Switcher
                                IconButton(
                                    onClick = {
                                        drawer = if (drawer == ToolbarDrawer.THEMES) ToolbarDrawer.NONE else ToolbarDrawer.THEMES
                                    },
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Palette,
                                        contentDescription = "Themes",
                                        tint = if (drawer == ToolbarDrawer.THEMES) theme.accentFace else theme.toolbarText,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }

                                // Clipboard / Emoji Shortcut
                                IconButton(
                                    onClick = {
                                        drawer = if (drawer == ToolbarDrawer.CLIPBOARD) ToolbarDrawer.NONE else ToolbarDrawer.CLIPBOARD
                                    },
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.ContentPaste,
                                        contentDescription = "Clipboard",
                                        tint = if (drawer == ToolbarDrawer.CLIPBOARD) theme.accentFace else theme.toolbarText,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }

                                if (settings.emojiButtonEnabled) {
                                    IconButton(
                                        onClick = {
                                            drawer = if (drawer == ToolbarDrawer.EMOJI) ToolbarDrawer.NONE else ToolbarDrawer.EMOJI
                                        },
                                        modifier = Modifier.size(34.dp),
                                    ) {
                                        Icon(
                                            imageVector = Icons.Rounded.EmojiEmotions,
                                            contentDescription = "Emoji & Kaomoji",
                                            tint = if (drawer == ToolbarDrawer.EMOJI) theme.accentFace else theme.toolbarText,
                                            modifier = Modifier.size(18.dp),
                                        )
                                    }
                                }

                                // App Settings Launcher
                                IconButton(
                                    onClick = onOpenAppSettings,
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Settings,
                                        contentDescription = "App settings",
                                        tint = theme.toolbarText,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }
                            }
                        }
                    }

                    // Far Right: Dedicated Auto-Prediction On/Off Toggle
                    IconButton(
                        onClick = onTogglePredictions,
                        modifier = Modifier.size(34.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Rounded.AutoAwesome,
                            contentDescription = if (settings.showSuggestions) {
                                "Turn off auto-predictions"
                            } else {
                                "Turn on auto-predictions"
                            },
                            tint = if (settings.showSuggestions) theme.accentFace else theme.toolbarMuted,
                            modifier = Modifier.size(18.dp),
                        )
                    }
                }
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

            // Settings Mode Drawer
            if (drawer == ToolbarDrawer.SETTINGS) {
                LazyColumn(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 190.dp)
                        .background(theme.toolbarBg)
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    item {
                        Text(
                            text = "Settings Mode",
                            color = theme.toolbarText,
                            fontSize = 12.sp,
                            fontWeight = FontWeight.SemiBold,
                        )
                        Spacer(Modifier.height(4.dp))
                        val toggleDefs = listOf(
                            Triple("emojiButtonEnabled", "Emoji Button", settings.emojiButtonEnabled),
                            Triple("spellCheckEnabled", "Spell Check", settings.spellCheckEnabled),
                            Triple("autoCorrect", "Auto-Correction", settings.autoCorrect),
                            Triple("showSuggestions", "Word Suggestions", settings.showSuggestions),
                            Triple("showNumberRow", "Number Row", settings.showNumberRow),
                            Triple("autoCapitalize", "Auto-Cap", settings.autoCapitalize),
                            Triple("doubleSpacePeriod", "Double-Space .", settings.doubleSpacePeriod),
                            Triple("autoSpaceAfterPunctuation", "Auto-Space Punct.", settings.autoSpaceAfterPunctuation),
                            Triple("showKeyPopup", "Key Popup", settings.showKeyPopup),
                            Triple("showAltHints", "Alt Hints", settings.showAltHints),
                            Triple("cursorScrubEnabled", "Space Scrubbing", settings.cursorScrubEnabled),
                            Triple("incognitoMode", "Incognito Mode", settings.incognitoMode),
                        )
                        FlowRow(
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            toggleDefs.forEach { (prefKey, label, isOn) ->
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (isOn) theme.accentFace else theme.keyFace)
                                        .border(1.dp, if (isOn) theme.accentFace else theme.keyBorder, RoundedCornerShape(6.dp))
                                        .clickable { onUpdateSetting(prefKey, !isOn) }
                                        .padding(horizontal = 8.dp, vertical = 6.dp),
                                ) {
                                    Text(
                                        text = "$label: ${if (isOn) "ON" else "OFF"}",
                                        color = if (isOn) theme.accentText else theme.keyText,
                                        fontSize = 10.sp,
                                        fontWeight = FontWeight.Medium,
                                    )
                                }
                            }
                        }
                    }
                    item {
                        Text(text = "Long-Press Spacebar", color = theme.toolbarMuted, fontSize = 10.sp)
                        Spacer(Modifier.height(4.dp))
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            SpaceLongPressAction.entries.forEach { opt ->
                                val active = settings.spaceLongPressAction == opt.id
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (active) theme.accentFace else theme.keyFace)
                                        .clickable { onUpdateSetting("spaceLongPressAction", opt.id) }
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                ) {
                                    Text(text = opt.label, color = if (active) theme.accentText else theme.keyText, fontSize = 10.sp)
                                }
                            }
                        }
                    }
                    item {
                        Text(text = "Long-Press Key for Settings", color = theme.toolbarMuted, fontSize = 10.sp)
                        Spacer(Modifier.height(4.dp))
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            SettingsLongPressKey.entries.forEach { opt ->
                                val active = settings.settingsLongPressKey == opt.id
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (active) theme.accentFace else theme.keyFace)
                                        .clickable { onUpdateSetting("settingsLongPressKey", opt.id) }
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                ) {
                                    Text(text = opt.label, color = if (active) theme.accentText else theme.keyText, fontSize = 10.sp)
                                }
                            }
                        }
                    }
                    item {
                        Text(text = "Display Mode & Layout", color = theme.toolbarMuted, fontSize = 10.sp)
                        Spacer(Modifier.height(4.dp))
                        FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            DisplayMode.entries.forEach { dm ->
                                val active = settings.displayMode == dm.id
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (active) theme.accentFace else theme.keyFace)
                                        .clickable { onUpdateSetting("displayMode", dm.id) }
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                ) {
                                    Text(text = dm.label, color = if (active) theme.accentText else theme.keyText, fontSize = 10.sp)
                                }
                            }
                            listOf("qwerty", "azerty", "qwertz", "dvorak", "colemak").forEach { lv ->
                                val active = settings.layoutVariant == lv
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(if (active) theme.accentFace else theme.keyFace)
                                        .clickable { onUpdateSetting("layoutVariant", lv) }
                                        .padding(horizontal = 8.dp, vertical = 5.dp),
                                ) {
                                    Text(text = lv.uppercase(), color = if (active) theme.accentText else theme.keyText, fontSize = 10.sp)
                                }
                            }
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Writing Assist Drawer
            if (drawer == ToolbarDrawer.ASSIST) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(theme.toolbarBg)
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                ) {
                    Text(
                        text = "Writing Assist · Select text then tap",
                        color = theme.toolbarMuted,
                        fontSize = 11.sp,
                    )
                    Spacer(Modifier.height(6.dp))
                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        listOf(
                            "proofread" to "Proofread",
                            "formal" to "Formal",
                            "casual" to "Casual",
                            "concise" to "Concise",
                            "expand" to "Expand",
                            "bullet" to "Bullets",
                            "title_case" to "Title Case",
                            "upper" to "UPPER",
                            "lower" to "lower",
                        ).forEach { (id, label) ->
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(7.dp))
                                    .background(if (id == "proofread") theme.accentFace else theme.keyFace)
                                    .border(1.dp, theme.keyBorder, RoundedCornerShape(7.dp))
                                    .clickable {
                                        onKeyFeedback(KeyAudioKind.SPACE)
                                        onApplyWritingAssist(id)
                                    }
                                    .padding(horizontal = 10.dp, vertical = 7.dp),
                            ) {
                                Text(
                                    text = label,
                                    color = if (id == "proofread") theme.accentText else theme.keyText,
                                    fontSize = 11.sp,
                                    fontWeight = FontWeight.Medium,
                                )
                            }
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Text Editing Pad Drawer
            if (drawer == ToolbarDrawer.EDIT) {
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(theme.toolbarBg)
                        .padding(horizontal = 10.dp, vertical = 8.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Left" to { onCursorScrub(-1) }, "Right" to { onCursorScrub(1) }, "All" to onSelectAll, "Copy" to onCopy).forEach { (lbl, act) ->
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(theme.keyFace)
                                    .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                    .clickable { act() }
                                    .padding(vertical = 9.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(text = lbl, color = theme.keyText, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            }
                        }
                    }
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Cut" to onCut, "Paste" to onPaste, "Undo" to onUndo, "Redo" to onRedo).forEach { (lbl, act) ->
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(theme.keyFace)
                                    .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                    .clickable { act() }
                                    .padding(vertical = 9.dp),
                                contentAlignment = Alignment.Center,
                            ) {
                                Text(text = lbl, color = theme.keyText, fontSize = 11.sp, fontWeight = FontWeight.Medium)
                            }
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Emoji & Kaomoji Drawer
            if (drawer == ToolbarDrawer.EMOJI) {
                LazyRow(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(theme.toolbarBg)
                        .padding(horizontal = 8.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    items(WritingAssistEngine.kaomojiList + listOf("😀", "😂", "🔥", "✨", "👍", "❤️", "🎉", "⚡", "💡", "⌨️", "🚀", "💯")) { sym ->
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(theme.keyFace)
                                .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                .clickable {
                                    onKeyFeedback(KeyAudioKind.LETTER)
                                    onCommitText(sym)
                                }
                                .padding(horizontal = 10.dp, vertical = 8.dp),
                        ) {
                            Text(text = sym, color = theme.keyText, fontSize = 14.sp)
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Expandable Pinned Clipboard Manager
            if (drawer == ToolbarDrawer.CLIPBOARD) {
                val sortedClips = remember(clipboardItems.toList()) {
                    clipboardItems.sortedByDescending { it.pinned }
                }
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
                            text = "Clipboard (${clipboardItems.size}/15)${if (settings.incognitoMode) " · Paused" else ""}",
                            color = theme.toolbarMuted,
                            fontSize = 11.sp,
                        )
                        if (clipboardItems.any { !it.pinned }) {
                            Text(
                                text = "Clear unpinned",
                                color = theme.toolbarText,
                                fontSize = 11.sp,
                                modifier = Modifier.clickable { onClearClipboard() },
                            )
                        }
                    }
                    Spacer(Modifier.height(6.dp))
                    if (sortedClips.isEmpty()) {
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
                                .heightIn(max = 140.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            items(sortedClips, key = { it.id }) { clip ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(theme.keyFace)
                                        .border(1.dp, if (clip.pinned) theme.accentFace else theme.keyBorder, RoundedCornerShape(8.dp))
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Text(
                                        text = clip.text,
                                        color = theme.keyText,
                                        fontSize = 12.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                onKeyFeedback(KeyAudioKind.LETTER)
                                                onCommitText(clip.text)
                                                drawer = ToolbarDrawer.NONE
                                            },
                                    )
                                    IconButton(onClick = { onTogglePinClipboard(clip.id) }, modifier = Modifier.size(28.dp)) {
                                        Icon(
                                            imageVector = Icons.Default.PushPin,
                                            contentDescription = if (clip.pinned) "Unpin" else "Pin",
                                            tint = if (clip.pinned) theme.accentFace else theme.toolbarMuted,
                                            modifier = Modifier.size(14.dp),
                                        )
                                    }
                                    IconButton(onClick = { onDeleteClipboard(clip.id) }, modifier = Modifier.size(28.dp)) {
                                        Icon(
                                            imageVector = Icons.Default.Delete,
                                            contentDescription = "Delete",
                                            tint = theme.toolbarMuted,
                                            modifier = Modifier.size(14.dp),
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Main Keycap Matrix
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 5.dp, vertical = 8.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                if (layout == KeyboardLayout.NUMPAD) {
                    rows.forEachIndexed { rIdx, rowKeys ->
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(5.dp),
                        ) {
                            rowKeys.forEach { numKey ->
                                key("np-$rIdx-$numKey") {
                                    val isOp = numKey in listOf("+", "-", "*", "/", "=")
                                    MechanicalKeycap(
                                        label = numKey,
                                        theme = theme,
                                        keyHeight = keyHeight,
                                        variant = if (isOp) KeyVariant.MODIFIER else KeyVariant.DEFAULT,
                                        showPopup = settings.showKeyPopup,
                                        showAltHints = false,
                                        longPressDelayMs = settings.longPressDelayMs.toLong(),
                                        modifier = Modifier.weight(1f),
                                        onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                                        onTrigger = { onCommitText(numKey) },
                                    )
                                }
                            }
                        }
                    }
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        MechanicalKeycap(
                            label = "ABC",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            variant = KeyVariant.MODIFIER,
                            showPopup = false,
                            modifier = Modifier.weight(1.2f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                            onTrigger = { layout = KeyboardLayout.QWERTY },
                        )
                        MechanicalKeycap(
                            label = "Space",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            showPopup = false,
                            modifier = Modifier.weight(1.6f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                            onTrigger = { onCommitText(" ") },
                        )
                        MechanicalKeycap(
                            label = "",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            variant = KeyVariant.MODIFIER,
                            showPopup = false,
                            modifier = Modifier.weight(1f),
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
                        MechanicalKeycap(
                            label = "",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            variant = KeyVariant.ACCENT,
                            showPopup = false,
                            modifier = Modifier.weight(1.2f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.RETURN) },
                            onTrigger = { onEnterPress() },
                        ) {
                            Icon(
                                imageVector = Icons.AutoMirrored.Filled.KeyboardReturn,
                                contentDescription = "Enter",
                                tint = theme.accentText,
                                modifier = Modifier.size(20.dp),
                            )
                        }
                    }
                } else {
                    // Dedicated Number Row (1-0)
                    if (settings.showNumberRow && layout == KeyboardLayout.QWERTY) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0").forEachIndexed { idx, num ->
                                if (settings.displayMode == "split" && idx == 5) {
                                    Spacer(Modifier.width(22.dp))
                                }
                                key("num-$num") {
                                    MechanicalKeycap(
                                        label = num,
                                        theme = theme,
                                        keyHeight = (keyHeight * 0.78f).coerceAtLeast(34.dp),
                                        showPopup = settings.showKeyPopup,
                                        showAltHints = settings.showAltHints,
                                        longPressDelayMs = settings.longPressDelayMs.toLong(),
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
                        val mid = (rows[0].size + 1) / 2
                        rows[0].forEachIndexed { idx, raw ->
                            if (settings.displayMode == "split" && idx == mid) {
                                Spacer(Modifier.width(22.dp))
                            }
                            val display = if (layout == KeyboardLayout.QWERTY && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                            val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                                if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                            }
                            key("$layout-${settings.layoutVariant}-r1-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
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
                            .padding(horizontal = if (layout == KeyboardLayout.QWERTY && settings.displayMode != "split") 14.dp else 0.dp),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        val mid = (rows[1].size + 1) / 2
                        rows[1].forEachIndexed { idx, raw ->
                            if (settings.displayMode == "split" && idx == mid) {
                                Spacer(Modifier.width(22.dp))
                            }
                            val display = if (layout == KeyboardLayout.QWERTY && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                            val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                                if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                            }
                            key("$layout-${settings.layoutVariant}-r2-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
                                    modifier = Modifier.weight(1f),
                                    onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                                    onTrigger = { override -> onCommitText(override ?: display) },
                                )
                            }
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
                            key("$layout-${settings.layoutVariant}-r3-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
                                    modifier = Modifier.weight(1f),
                                    onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                                    onTrigger = { override -> onCommitText(override ?: display) },
                                )
                            }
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

                    // Row 4: Mode switch, Comma, Spacebar (scrub + long-press action), Period, Dynamic Enter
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
                            showAltHints = settings.settingsLongPressKey == "symbols",
                            altHintOverride = if (settings.settingsLongPressKey == "symbols") "⚙" else null,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1.45f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                            onTrigger = {
                                layout = if (layout == KeyboardLayout.QWERTY) KeyboardLayout.SYMBOLS else KeyboardLayout.QWERTY
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "symbols") {
                                { drawer = ToolbarDrawer.SETTINGS }
                            } else null,
                        )

                        MechanicalKeycap(
                            label = ",",
                            theme = theme,
                            keyHeight = keyHeight,
                            variant = KeyVariant.MODIFIER,
                            showPopup = settings.showKeyPopup,
                            showAltHints = settings.settingsLongPressKey == "comma",
                            altHintOverride = if (settings.settingsLongPressKey == "comma") "⚙" else null,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = {
                                onCommitText(if (settings.autoSpaceAfterPunctuation) ", " else ",")
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "comma") {
                                { drawer = ToolbarDrawer.SETTINGS }
                            } else null,
                        )

                        // Spacebar with horizontal cursor scrubbing & configurable long-press action
                        val scrubThresholdPx = with(LocalDensity.current) { 12.dp.toPx() }
                        var scrubAccum by remember { mutableFloatStateOf(0f) }

                        Box(
                            modifier = Modifier
                                .weight(4.5f)
                                .height(keyHeight + 4.dp)
                                .pointerInput(settings.cursorScrubEnabled) {
                                    if (!settings.cursorScrubEnabled) return@pointerInput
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
                                .pointerInput(settings.spaceLongPressAction, settings.settingsLongPressKey) {
                                    detectTapGestures(
                                        onPress = {
                                            onKeyFeedback(KeyAudioKind.SPACE)
                                            tryAwaitRelease()
                                        },
                                        onLongPress = {
                                            val action = if (settings.settingsLongPressKey == "space") "settings" else settings.spaceLongPressAction
                                            when (action) {
                                                "writing_assist" -> drawer = ToolbarDrawer.ASSIST
                                                "cursor" -> drawer = ToolbarDrawer.EDIT
                                                "emoji" -> drawer = ToolbarDrawer.EMOJI
                                                "settings" -> drawer = ToolbarDrawer.SETTINGS
                                                else -> drawer = ToolbarDrawer.SETTINGS
                                            }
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
                                    text = if (isScrubbing) "← Scrub cursor →" else settings.layoutVariant.uppercase(),
                                    color = if (isScrubbing) theme.accentFace else theme.toolbarMuted,
                                    fontSize = 11.sp,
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
                            showAltHints = settings.showAltHints || settings.settingsLongPressKey == "period",
                            altHintOverride = if (settings.settingsLongPressKey == "period") "⚙" else null,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = { override ->
                                val out = override ?: "."
                                onCommitText(if (settings.autoSpaceAfterPunctuation && out == ".") ". " else out)
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "period") {
                                { drawer = ToolbarDrawer.SETTINGS }
                            } else null,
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
    }
}
