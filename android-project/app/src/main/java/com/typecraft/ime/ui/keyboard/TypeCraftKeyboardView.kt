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
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Backspace
import androidx.compose.material.icons.automirrored.filled.KeyboardReturn
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.KeyboardCapslock
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.outlined.KeyboardArrowUp
import androidx.compose.material.icons.rounded.AutoAwesome
import androidx.compose.material.icons.rounded.ContentPaste
import androidx.compose.material.icons.rounded.EmojiEmotions
import androidx.compose.material.icons.rounded.GraphicEq
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material.icons.rounded.Mic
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
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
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
import com.typecraft.ime.model.KeyboardLayer
import com.typecraft.ime.model.KeyboardLayouts
import com.typecraft.ime.model.SettingsLongPressKey
import com.typecraft.ime.model.ShiftMode
import com.typecraft.ime.model.SpaceLongPressAction
import com.typecraft.ime.model.ToolbarDrawer
import com.typecraft.ime.nlp.WritingAssistEngine
import com.typecraft.ime.theme.KeyboardThemes

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun TypeCraftKeyboardView(
    settings: KeyboardSettings,
    activeLayer: KeyboardLayer = KeyboardLayer.ALPHABET,
    onLayerChange: (KeyboardLayer) -> Unit = {},
    activeDrawer: ToolbarDrawer = ToolbarDrawer.NONE,
    onDrawerChange: (ToolbarDrawer) -> Unit = {},
    uiResetToken: Int = 0,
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
    onStartVoiceTyping: () -> Unit = {},
    onRecordRecentEmoji: (String) -> Unit = {},
    onShiftTap: () -> Unit,
    onBackspacePress: () -> Unit,
    onBackspaceSwipeLeft: () -> Unit = {},
    onStartContinuousBackspace: () -> Unit,
    onStopContinuousBackspace: () -> Unit,
    onSpaceTap: () -> Unit,
    onCursorScrub: (Int) -> Unit,
    onEnterPress: () -> Unit,
    onSelectTheme: (String) -> Unit,
    onToggleMute: () -> Unit,
    onPasteClipboardEntry: (String) -> Unit = {},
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
    val allThemes = remember(settings.customThemesSerialized) {
        KeyboardThemes.allWithCustom(settings.customThemesSerialized)
    }
    val theme = remember(settings.skinId, settings.customThemesSerialized) {
        KeyboardThemes.forSkinId(settings.skinId, settings.customThemesSerialized)
    }
    val keyHeight = if (settings.displayMode == "floating") {
        (settings.keyHeightDp * 0.88f).toInt().coerceAtLeast(40).dp
    } else {
        settings.keyHeightDp.dp
    }
    var isScrubbing by remember { mutableStateOf(false) }

    val rows = when (activeLayer) {
        KeyboardLayer.ALPHABET -> KeyboardLayouts.letterRowsFor(settings.layoutVariant)
        KeyboardLayer.SYMBOLS -> KeyboardLayouts.symbolRows
        KeyboardLayer.EXTENDED -> KeyboardLayouts.extendedRows
        KeyboardLayer.NUMPAD -> KeyboardLayouts.numpadRows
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
                            // Predictions OFF -> 4 Quick-utility icons: Clipboard, Sound Switcher, Theme Switcher, Settings
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceEvenly,
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                // Clipboard Shortcut
                                IconButton(
                                    onClick = {
                                        onDrawerChange(
                                            if (activeDrawer == ToolbarDrawer.CLIPBOARD) ToolbarDrawer.NONE else ToolbarDrawer.CLIPBOARD,
                                        )
                                    },
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.ContentPaste,
                                        contentDescription = "Clipboard history",
                                        tint = if (activeDrawer == ToolbarDrawer.CLIPBOARD) theme.accentFace else theme.toolbarText,
                                        modifier = Modifier.size(18.dp),
                                    )
                                }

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
                                        onDrawerChange(
                                            if (activeDrawer == ToolbarDrawer.THEMES) ToolbarDrawer.NONE else ToolbarDrawer.THEMES,
                                        )
                                    },
                                    modifier = Modifier.size(34.dp),
                                ) {
                                    Icon(
                                        imageVector = Icons.Rounded.Palette,
                                        contentDescription = "Themes",
                                        tint = if (activeDrawer == ToolbarDrawer.THEMES) theme.accentFace else theme.toolbarText,
                                        modifier = Modifier.size(18.dp),
                                    )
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

                    // Right: Speak-to-Type Mic Button (when enabled) + Auto-Prediction Toggle
                    if (settings.voiceButtonEnabled) {
                        IconButton(
                            onClick = onStartVoiceTyping,
                            modifier = Modifier.size(34.dp),
                        ) {
                            Icon(
                                imageVector = Icons.Rounded.Mic,
                                contentDescription = "Speak to type",
                                tint = theme.toolbarText,
                                modifier = Modifier.size(18.dp),
                            )
                        }
                    }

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
            if (activeDrawer == ToolbarDrawer.THEMES) {
                LazyRow(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(theme.toolbarBg)
                        .padding(horizontal = 8.dp, vertical = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    items(allThemes, key = { it.id }) { option ->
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
            if (activeDrawer == ToolbarDrawer.SETTINGS) {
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
                            Triple("voiceButtonEnabled", "Voice Mic", settings.voiceButtonEnabled),
                            Triple("emojiButtonEnabled", "Emoji Button", settings.emojiButtonEnabled),
                            Triple("aiPredictionsEnabled", "AI Predictions", settings.aiPredictionsEnabled),
                            Triple("aiWritingAssistEnabled", "AI Assist", settings.aiWritingAssistEnabled),
                            Triple("emojiSuggestionsEnabled", "Emoji Suggest", settings.emojiSuggestionsEnabled),
                            Triple("smartWritingEnabled", "Smart Writing", settings.smartWritingEnabled),
                            Triple("inlineCalculatorEnabled", "Inline Math", settings.inlineCalculatorEnabled),
                            Triple("textShortcutsEnabled", "Text Shortcuts", settings.textShortcutsEnabled),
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
                            Triple("reduceMotionEnabled", "Fast Mode", settings.reduceMotionEnabled),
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
            if (activeDrawer == ToolbarDrawer.ASSIST) {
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
            if (activeDrawer == ToolbarDrawer.EDIT) {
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

            // Gboard-style Categorized & Searchable Emoji / Kaomoji Drawer
            if (activeDrawer == ToolbarDrawer.EMOJI) {
                var selectedEmojiCat by remember { mutableStateOf("Smileys") }
                var emojiSearch by remember { mutableStateOf("") }
                val recentList = remember(settings.recentEmojis) {
                    settings.recentEmojis.split(",").map { it.trim() }.filter { it.isNotEmpty() }
                }
                val emojiCatalog = remember {
                    listOf(
                        Triple("😀", "Smileys", "grin happy smile"),
                        Triple("😄", "Smileys", "smile happy joy"),
                        Triple("😂", "Smileys", "laugh cry lol funny"),
                        Triple("🤣", "Smileys", "rofl laugh hilarious"),
                        Triple("😊", "Smileys", "blush warm happy"),
                        Triple("😍", "Smileys", "love heart eyes"),
                        Triple("😎", "Smileys", "cool shades"),
                        Triple("🤔", "Smileys", "think hmm idea"),
                        Triple("😢", "Smileys", "sad cry tear"),
                        Triple("😭", "Smileys", "sob cry"),
                        Triple("😮", "Smileys", "wow surprise"),
                        Triple("🥳", "Smileys", "party celebrate"),
                        Triple("😴", "Smileys", "sleep tired"),
                        Triple("😇", "Smileys", "angel innocent"),
                        Triple("🤩", "Smileys", "star struck wow"),
                        Triple("🙏", "Gestures", "thanks please pray"),
                        Triple("👍", "Gestures", "ok good yes thumbs up"),
                        Triple("👎", "Gestures", "no bad thumbs down"),
                        Triple("👏", "Gestures", "clap applause"),
                        Triple("🙌", "Gestures", "hooray praise"),
                        Triple("👌", "Gestures", "ok perfect"),
                        Triple("👋", "Gestures", "hi hello wave bye"),
                        Triple("🤝", "Gestures", "handshake deal"),
                        Triple("💪", "Gestures", "strong flex"),
                        Triple("✌️", "Gestures", "peace victory"),
                        Triple("❤️", "Hearts", "love red heart"),
                        Triple("🧡", "Hearts", "orange heart"),
                        Triple("💛", "Hearts", "yellow heart"),
                        Triple("💚", "Hearts", "green heart"),
                        Triple("💙", "Hearts", "blue heart"),
                        Triple("💜", "Hearts", "purple heart"),
                        Triple("🖤", "Hearts", "black heart"),
                        Triple("🤍", "Hearts", "white heart"),
                        Triple("💯", "Hearts", "100 perfect"),
                        Triple("🔥", "Objects", "fire hot lit"),
                        Triple("✨", "Objects", "sparkle magic clean"),
                        Triple("🎉", "Objects", "party confetti celebrate"),
                        Triple("🚀", "Objects", "rocket launch fast"),
                        Triple("⚡", "Objects", "lightning fast zap"),
                        Triple("💡", "Objects", "idea bulb light"),
                        Triple("⌨️", "Objects", "keyboard type mechanical"),
                        Triple("🎵", "Objects", "music song"),
                        Triple("☕", "Objects", "coffee drink morning"),
                        Triple("⭐", "Objects", "star favorite"),
                        Triple("☀️", "Objects", "sun bright day"),
                        Triple("🌙", "Objects", "moon night"),
                        Triple("✅", "Objects", "check done yes"),
                        Triple("📌", "Objects", "pin save"),
                    )
                }
                val emojiTabs = listOf("Recent", "Smileys", "Gestures", "Hearts", "Objects", "Kaomoji")
                val visibleItems = remember(selectedEmojiCat, emojiSearch, recentList) {
                    val q = emojiSearch.trim().lowercase()
                    when {
                        q.isNotEmpty() -> emojiCatalog
                            .filter { it.first.contains(q) || it.third.contains(q) || it.second.lowercase().contains(q) }
                            .map { it.first }
                        selectedEmojiCat == "Recent" -> recentList
                        selectedEmojiCat == "Kaomoji" -> WritingAssistEngine.kaomojiList
                        else -> emojiCatalog.filter { it.second == selectedEmojiCat }.map { it.first }
                    }
                }

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(max = 210.dp)
                        .background(theme.toolbarBg)
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(8.dp))
                            .background(theme.keyFace)
                            .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                            .padding(horizontal = 8.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        Icon(
                            imageVector = Icons.Default.Search,
                            contentDescription = null,
                            tint = theme.toolbarMuted,
                            modifier = Modifier.size(14.dp),
                        )
                        BasicTextField(
                            value = emojiSearch,
                            onValueChange = { emojiSearch = it },
                            singleLine = true,
                            textStyle = TextStyle(color = theme.keyText, fontSize = 12.sp),
                            cursorBrush = SolidColor(theme.accentFace),
                            modifier = Modifier.weight(1f),
                            decorationBox = { inner ->
                                if (emojiSearch.isEmpty()) {
                                    Text("Search emoji...", color = theme.toolbarMuted, fontSize = 12.sp)
                                }
                                inner()
                            },
                        )
                    }

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        items(emojiTabs) { tab ->
                            val active = tab == selectedEmojiCat && emojiSearch.isBlank()
                            Column(
                                modifier = Modifier
                                    .clickable {
                                        emojiSearch = ""
                                        selectedEmojiCat = tab
                                    }
                                    .padding(vertical = 2.dp),
                                horizontalAlignment = Alignment.CenterHorizontally,
                            ) {
                                Text(
                                    text = tab,
                                    color = if (active) theme.accentFace else theme.toolbarMuted,
                                    fontSize = 11.sp,
                                    fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal,
                                )
                                if (active) {
                                    Box(
                                        modifier = Modifier
                                            .padding(top = 2.dp)
                                            .width(24.dp)
                                            .height(2.dp)
                                            .background(theme.accentFace),
                                    )
                                }
                            }
                        }
                    }

                    LazyColumn(modifier = Modifier.fillMaxWidth().heightIn(max = 125.dp)) {
                        item {
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp),
                            ) {
                                visibleItems.forEach { sym ->
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(theme.keyFace)
                                            .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                            .clickable {
                                                onKeyFeedback(KeyAudioKind.LETTER)
                                                onCommitText(sym)
                                                if (selectedEmojiCat != "Kaomoji") {
                                                    onRecordRecentEmoji(sym)
                                                }
                                            }
                                            .padding(horizontal = 9.dp, vertical = 7.dp),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(
                                            text = sym,
                                            color = theme.keyText,
                                            fontSize = if (selectedEmojiCat == "Kaomoji") 12.sp else 18.sp,
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
                HorizontalDivider(color = theme.deckBorder, thickness = 1.dp)
            }

            // Inline Horizontal Clipboard History Chip Strip (last 5 unique copies + Clear)
            if (activeDrawer == ToolbarDrawer.CLIPBOARD) {
                val recentClips = clipboardItems.take(5)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(theme.toolbarBg)
                        .padding(horizontal = 8.dp, vertical = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    if (recentClips.isEmpty()) {
                        Text(
                            text = if (settings.incognitoMode) {
                                "Clipboard paused in Incognito"
                            } else {
                                "Copy text to save it here (last 5)"
                            },
                            color = theme.toolbarMuted,
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                            modifier = Modifier
                                .weight(1f)
                                .padding(horizontal = 4.dp, vertical = 6.dp),
                        )
                    } else {
                        LazyRow(
                            modifier = Modifier.weight(1f),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            items(recentClips, key = { it.id }) { clip ->
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(theme.keyFace)
                                        .border(
                                            width = 1.dp,
                                            color = if (clip.pinned) theme.accentFace else theme.keyBorder,
                                            shape = RoundedCornerShape(8.dp),
                                        )
                                        .clickable {
                                            onPasteClipboardEntry(clip.text)
                                        }
                                        .padding(horizontal = 10.dp, vertical = 6.dp),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text(
                                        text = clip.text.replace("\n", " ").trim(),
                                        color = theme.keyText,
                                        fontSize = 11.sp,
                                        fontWeight = FontWeight.Medium,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.width(120.dp),
                                    )
                                }
                            }
                        }
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                                .background(theme.modifierFace)
                                .border(1.dp, theme.keyBorder, RoundedCornerShape(8.dp))
                                .clickable { onClearClipboard() }
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = "Clear",
                                color = theme.accentFace,
                                fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                            )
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
                if (activeLayer == KeyboardLayer.NUMPAD) {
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
                                        resetToken = uiResetToken,
                                        longPressDelayMs = settings.longPressDelayMs.toLong(),
                                        reduceMotion = settings.reduceMotionEnabled,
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
                            resetToken = uiResetToken,
                            modifier = Modifier.weight(1.2f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                            onTrigger = { onLayerChange(KeyboardLayer.ALPHABET) },
                        )
                        MechanicalKeycap(
                            label = "Space",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            showPopup = false,
                            resetToken = uiResetToken,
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
                            resetToken = uiResetToken,
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.BACKSPACE) },
                            onTrigger = { onBackspacePress() },
                            onSwipeLeft = onBackspaceSwipeLeft,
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
                            resetToken = uiResetToken,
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
                    if (settings.showNumberRow && activeLayer == KeyboardLayer.ALPHABET) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            KeyboardLayouts.topRowDigits.forEachIndexed { idx, num ->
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
                                        resetToken = uiResetToken,
                                        longPressDelayMs = settings.longPressDelayMs.toLong(),
                                        reduceMotion = settings.reduceMotionEnabled,
                                        modifier = Modifier.weight(1f),
                                        onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                                        onTrigger = { override -> onCommitText(override ?: num) },
                                    )
                                }
                            }
                        }
                    }

                    // Row 1 (with subtle 1-0 long-press digit hints on Q-P)
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        val mid = (rows[0].size + 1) / 2
                        val showTopRowDigits = activeLayer == KeyboardLayer.ALPHABET &&
                            settings.layoutVariant == "qwerty" &&
                            !settings.showNumberRow
                        rows[0].forEachIndexed { idx, raw ->
                            if (settings.displayMode == "split" && idx == mid) {
                                Spacer(Modifier.width(22.dp))
                            }
                            val display = if (activeLayer == KeyboardLayer.ALPHABET && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                            val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                                if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                            }
                            val digitHint = if (showTopRowDigits) KeyboardLayouts.topRowDigits.getOrNull(idx) else null
                            key("$activeLayer-${settings.layoutVariant}-r1-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    longPressDigit = digitHint,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints || digitHint != null,
                                    resetToken = uiResetToken,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
                                    reduceMotion = settings.reduceMotionEnabled,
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
                            .padding(horizontal = if (activeLayer == KeyboardLayer.ALPHABET && settings.displayMode != "split") 14.dp else 0.dp),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        val mid = (rows[1].size + 1) / 2
                        rows[1].forEachIndexed { idx, raw ->
                            if (settings.displayMode == "split" && idx == mid) {
                                Spacer(Modifier.width(22.dp))
                            }
                            val display = if (activeLayer == KeyboardLayer.ALPHABET && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                            val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                                if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                            }
                            key("$activeLayer-${settings.layoutVariant}-r2-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints,
                                    resetToken = uiResetToken,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
                                    reduceMotion = settings.reduceMotionEnabled,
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
                        if (activeLayer == KeyboardLayer.ALPHABET) {
                            MechanicalKeycap(
                                label = "",
                                popupText = null,
                                theme = theme,
                                keyHeight = keyHeight,
                                variant = if (shiftMode != ShiftMode.NORMAL) KeyVariant.ACCENT else KeyVariant.MODIFIER,
                                activeState = shiftMode != ShiftMode.NORMAL,
                                showPopup = false,
                                resetToken = uiResetToken,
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
                                label = if (activeLayer == KeyboardLayer.SYMBOLS) "=\\<" else "?123",
                                popupText = null,
                                theme = theme,
                                keyHeight = keyHeight,
                                variant = KeyVariant.MODIFIER,
                                showPopup = false,
                                resetToken = uiResetToken,
                                modifier = Modifier.weight(1.45f),
                                onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                                onTrigger = {
                                    onLayerChange(
                                        if (activeLayer == KeyboardLayer.SYMBOLS) KeyboardLayer.EXTENDED else KeyboardLayer.SYMBOLS,
                                    )
                                },
                            )
                        }

                        rows[2].forEach { raw ->
                            val display = if (activeLayer == KeyboardLayer.ALPHABET && shiftMode != ShiftMode.NORMAL) raw.uppercase() else raw
                            val alts = KeyboardLayouts.accentAlternates[raw].orEmpty().map {
                                if (shiftMode != ShiftMode.NORMAL) it.uppercase() else it
                            }
                            key("$activeLayer-${settings.layoutVariant}-r3-$raw") {
                                MechanicalKeycap(
                                    label = display,
                                    theme = theme,
                                    keyHeight = keyHeight,
                                    alternates = alts,
                                    showPopup = settings.showKeyPopup,
                                    showAltHints = settings.showAltHints,
                                    resetToken = uiResetToken,
                                    longPressDelayMs = settings.longPressDelayMs.toLong(),
                                    reduceMotion = settings.reduceMotionEnabled,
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
                            resetToken = uiResetToken,
                            modifier = Modifier.weight(1.45f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.BACKSPACE) },
                            onTrigger = { onBackspacePress() },
                            onSwipeLeft = onBackspaceSwipeLeft,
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

                    // Row 4: Mode switch, Comma, Spacebar (18.dp trackpad + long-press action), Period, Dynamic Enter
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(5.dp),
                    ) {
                        MechanicalKeycap(
                            label = if (activeLayer == KeyboardLayer.ALPHABET) "?123" else "ABC",
                            popupText = null,
                            theme = theme,
                            keyHeight = keyHeight,
                            variant = KeyVariant.MODIFIER,
                            showPopup = false,
                            showAltHints = settings.settingsLongPressKey == "symbols",
                            altHintOverride = if (settings.settingsLongPressKey == "symbols") "⚙" else null,
                            resetToken = uiResetToken,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1.45f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                            onTrigger = {
                                onLayerChange(
                                    if (activeLayer == KeyboardLayer.ALPHABET) KeyboardLayer.SYMBOLS else KeyboardLayer.ALPHABET,
                                )
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "symbols") {
                                { onDrawerChange(ToolbarDrawer.SETTINGS) }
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
                            resetToken = uiResetToken,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = {
                                onCommitText(if (settings.autoSpaceAfterPunctuation) ", " else ",")
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "comma") {
                                { onDrawerChange(ToolbarDrawer.SETTINGS) }
                            } else null,
                        )

                        // Dedicated Gboard-style Emoji Button left of Spacebar
                        if (settings.emojiButtonEnabled) {
                            MechanicalKeycap(
                                label = "",
                                popupText = null,
                                theme = theme,
                                keyHeight = keyHeight,
                                variant = KeyVariant.MODIFIER,
                                activeState = activeDrawer == ToolbarDrawer.EMOJI,
                                showPopup = false,
                                resetToken = uiResetToken,
                                reduceMotion = settings.reduceMotionEnabled,
                                modifier = Modifier.weight(1f),
                                onPressStart = { onKeyFeedback(KeyAudioKind.SPACE) },
                                onTrigger = {
                                    onDrawerChange(
                                        if (activeDrawer == ToolbarDrawer.EMOJI) ToolbarDrawer.NONE else ToolbarDrawer.EMOJI,
                                    )
                                },
                            ) {
                                Icon(
                                    imageVector = Icons.Rounded.EmojiEmotions,
                                    contentDescription = "Open emoji picker",
                                    tint = if (activeDrawer == ToolbarDrawer.EMOJI) theme.accentFace else theme.modifierText,
                                    modifier = Modifier.size(19.dp),
                                )
                            }
                        }

                        // Spacebar Trackpad Cursor Control (18.dp per step) & configurable long-press action
                        val scrubThresholdPx = with(LocalDensity.current) { 18.dp.toPx() }
                        var scrubAccum by remember { mutableFloatStateOf(0f) }

                        Box(
                            modifier = Modifier
                                .weight(if (settings.emojiButtonEnabled) 3.7f else 4.5f)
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
                                                "voice" -> onStartVoiceTyping()
                                                "writing_assist" -> onDrawerChange(ToolbarDrawer.ASSIST)
                                                "cursor" -> onDrawerChange(ToolbarDrawer.EDIT)
                                                "emoji" -> onDrawerChange(ToolbarDrawer.EMOJI)
                                                "settings" -> onDrawerChange(ToolbarDrawer.SETTINGS)
                                                else -> onDrawerChange(ToolbarDrawer.SETTINGS)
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
                            resetToken = uiResetToken,
                            longPressDelayMs = settings.longPressDelayMs.toLong(),
                            modifier = Modifier.weight(1f),
                            onPressStart = { onKeyFeedback(KeyAudioKind.LETTER) },
                            onTrigger = { override ->
                                val out = override ?: "."
                                onCommitText(if (settings.autoSpaceAfterPunctuation && out == ".") ". " else out)
                            },
                            onCustomLongPress = if (settings.settingsLongPressKey == "period") {
                                { onDrawerChange(ToolbarDrawer.SETTINGS) }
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
