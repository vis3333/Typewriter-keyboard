package com.typecraft.ime.ui.companion

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import android.widget.Toast
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalClipboardManager
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.typecraft.ime.data.MediaCatalog
import com.typecraft.ime.data.MediaKind
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.theme.KeyboardThemeSpec
import com.typecraft.ime.theme.KeyboardThemes

private const val DEVELOPER_UPI_ID = "vr.vishalrana33@okaxis"
private const val DEVELOPER_UPI_URI =
    "upi://pay?pa=vr.vishalrana33@okaxis&pn=Vishal%20Rana&tn=Support%20TypeCraft%20IME&cu=INR"

@Composable
fun CompanionScreen(
    viewModel: CompanionViewModel,
    onRequestMicPermission: () -> Unit = {},
) {
    val context = LocalContext.current
    val clipboard = LocalClipboardManager.current
    val settings by viewModel.settings.collectAsState()
    val status by viewModel.imeStatus.collectAsState()
    var activeTab by remember { mutableIntStateOf(0) }
    var testText by remember { mutableStateOf("Tap here to test your mechanical switches, emoji picker, and smart suggestions.") }
    var themeQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }
    var showCreator by remember { mutableStateOf(false) }
    var draftName by remember { mutableStateOf("My Custom Theme") }
    var draftDeckHex by remember { mutableStateOf("#1A2230") }
    var draftKeyHex by remember { mutableStateOf("#2B364A") }
    var draftAccentHex by remember { mutableStateOf("#38BDF8") }
    var draftTextHex by remember { mutableStateOf("#F1F5F9") }
    var draftRadius by remember { mutableIntStateOf(11) }
    var showCoffeeDialog by remember { mutableStateOf(false) }
    var mediaSearch by remember { mutableStateOf("") }
    var newMediaTitle by remember { mutableStateOf("") }
    var newMediaTags by remember { mutableStateOf("") }
    var newMediaEmoji by remember { mutableStateOf("✨") }
    var newMediaKind by remember { mutableStateOf(MediaKind.STICKER) }

    val mediaPickerLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.GetContent(),
    ) { uri: Uri? ->
        if (uri != null) {
            viewModel.importCustomMedia(
                context = context,
                uri = uri,
                title = newMediaTitle,
                tags = newMediaTags,
                kind = newMediaKind,
            ) { saved ->
                val msg = if (saved) {
                    newMediaTitle = ""
                    newMediaTags = ""
                    "Added custom ${if (newMediaKind == MediaKind.GIF) "GIF" else "sticker"}!"
                } else {
                    "Pick a GIF/PNG/WebP/JPG under 3 MB."
                }
                Toast.makeText(context, msg, Toast.LENGTH_SHORT).show()
            }
        }
    }

    val paperBg = Color(0xFFFBF9F3)
    val ink = Color(0xFF171717)
    val muted = Color(0xFF57534E)
    val crimson = Color(0xFFB92B27)
    val hairline = Color(0x18171717)

    val allThemes = remember(settings.customThemesSerialized) {
        KeyboardThemes.allWithCustom(settings.customThemesSerialized)
    }
    val categories = remember(allThemes) {
        listOf("All") + allThemes.map { it.category }.distinct()
    }
    val filteredThemes = remember(themeQuery, selectedCategory, allThemes) {
        val q = themeQuery.trim().lowercase()
        allThemes.filter { theme ->
            val catMatch = selectedCategory == "All" || theme.category == selectedCategory
            val qMatch = q.isEmpty() || theme.name.lowercase().contains(q) || theme.category.lowercase().contains(q)
            catMatch && qMatch
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F2EE))
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp),
    ) {
        // Header
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = "TypeCraft IME",
                fontSize = 28.sp,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )
            Text(
                text = "Configure every typing feature, try live voice & AI tools, or open the dedicated Theme Studio.",
                fontSize = 13.sp,
                color = muted,
                lineHeight = 19.sp,
            )
        }

        // Top Navigation Tabs: Setup | Settings | Themes | About
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(Color.White)
                .border(1.dp, hairline, RoundedCornerShape(12.dp))
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            listOf("Setup", "Settings", "Themes", "About").forEachIndexed { idx, label ->
                val selected = activeTab == idx
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(9.dp))
                        .background(if (selected) ink else Color.Transparent)
                        .clickable { activeTab = idx }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = label,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = if (selected) Color.White else muted,
                    )
                }
            }
        }

        when (activeTab) {
            0 -> {
                // 1. 2-Step Setup Wizard
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    Text("01. Setup Wizard", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)

                    SetupStepRow(
                        stepLabel = "Step 1 · Enable in System Settings",
                        detail = if (status.isEnabled) "TypeCraft is enabled." else "Allow TypeCraft in Android Language & Input settings.",
                        done = status.isEnabled,
                        buttonLabel = if (status.isEnabled) "Enabled" else "Open Settings",
                        crimson = crimson,
                        ink = ink,
                        muted = muted,
                        onClick = {
                            val intent = Intent(Settings.ACTION_INPUT_METHOD_SETTINGS).apply {
                                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            }
                            context.startActivity(intent)
                        },
                    )

                    HorizontalDivider(color = hairline)

                    SetupStepRow(
                        stepLabel = "Step 2 · Switch active keyboard",
                        detail = if (status.isSelected) "TypeCraft is your active input method." else "Pick TypeCraft Mechanical Keyboard from the selector.",
                        done = status.isSelected,
                        buttonLabel = if (status.isSelected) "Selected" else "Choose IME",
                        crimson = crimson,
                        ink = ink,
                        muted = muted,
                        onClick = {
                            val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                            imm.showInputMethodPicker()
                            viewModel.refreshImeStatus()
                        },
                    )
                }

                // 2. Vintage Paper Live Typewriter Playground
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(paperBg)
                        .border(1.dp, Color(0x26403A30), RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text("02. Live Typewriter Playground", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)
                    OutlinedTextField(
                        value = testText,
                        onValueChange = { testText = it },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(150.dp),
                        textStyle = TextStyle(
                            fontFamily = FontFamily.Serif,
                            fontSize = 17.sp,
                            lineHeight = 25.sp,
                            color = ink,
                        ),
                        placeholder = { Text("Begin typing to hear your switches...") },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = crimson,
                            unfocusedBorderColor = hairline,
                            focusedContainerColor = Color.Transparent,
                            unfocusedContainerColor = Color.Transparent,
                        ),
                    )
                    Text(
                        text = "Tip: Try typing 12+8=, omw, or happy to trigger inline math, shortcuts, and emoji suggestions.",
                        fontSize = 11.sp,
                        color = muted,
                    )
                }
            }

            1 -> {
                // Sound & Haptics Card
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text("Acoustics & Feel", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)

                    SoundProfile.entries.forEach { profile ->
                        val active = settings.soundProfile == profile
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(10.dp))
                                .background(if (active) Color(0xFFF4F2EE) else Color.Transparent)
                                .border(1.dp, if (active) ink else hairline, RoundedCornerShape(10.dp))
                                .clickable { viewModel.setSoundProfile(profile) }
                                .padding(horizontal = 14.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(profile.displayName, fontSize = 13.sp, color = ink, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
                            if (active) {
                                Icon(Icons.Default.CheckCircle, contentDescription = null, tint = crimson, modifier = Modifier.size(18.dp))
                            }
                        }
                    }

                    HorizontalDivider(color = hairline)

                    ToggleRow("Keystroke Audio", "Play mechanical switch sounds on press", settings.soundEnabled, ink, muted, viewModel::setSoundEnabled)
                    SliderRow("Switch Volume", "${(settings.volume * 100).toInt()}%", settings.volume, 0f..1f, crimson, viewModel::setVolume)
                    ToggleRow("Tactile Haptics", "Subtle vibration click on each keystroke", settings.hapticEnabled, ink, muted, viewModel::setHapticEnabled)
                    SliderRow("Haptic Strength", "${(settings.hapticStrength * 100).toInt()}%", settings.hapticStrength, 0f..1f, crimson, viewModel::setHapticStrength)
                    SliderRow("Key Height", "${settings.keyHeightDp} dp", settings.keyHeightDp.toFloat(), 42f..64f, crimson) { viewModel.setKeyHeightDp(it.toInt()) }
                }

                // Smart & AI Features Toggles
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text("Smart, Voice & AI Features", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)
                    ToggleRow("Voice Mic Button", "Show Speak to Type button on top bar", settings.voiceButtonEnabled, ink, muted, viewModel::setVoiceButtonEnabled)
                    ToggleRow("Hands-Free Continuous Voice", "Keep listening across pauses with voice commands", settings.handsFreeVoiceEnabled, ink, muted, viewModel::setHandsFreeVoiceEnabled)
                    Button(
                        onClick = onRequestMicPermission,
                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF4F2EE), contentColor = ink),
                        shape = RoundedCornerShape(10.dp),
                    ) {
                        Text("Allow Microphone Permission", fontSize = 12.sp, fontWeight = FontWeight.Medium)
                    }
                    ToggleRow("Word Suggestions", "3-chip live prediction strip above keyboard", settings.showSuggestions, ink, muted, viewModel::setShowSuggestions)
                    ToggleRow("AI Text Prediction", "Context-aware next-word predictions", settings.aiPredictionsEnabled, ink, muted, viewModel::setAiPredictionsEnabled)
                    ToggleRow("AI Writing Assist", "Tone rewrite, proofread, and smart replies", settings.aiWritingAssistEnabled, ink, muted, viewModel::setAiWritingAssistEnabled)
                    ToggleRow("Smart Writing", "Multi-word phrase continuations", settings.smartWritingEnabled, ink, muted, viewModel::setSmartWritingEnabled)
                    ToggleRow("Emoji Suggestions", "Suggest matching emojis for typed words", settings.emojiSuggestionsEnabled, ink, muted, viewModel::setEmojiSuggestionsEnabled)
                    ToggleRow("Inline Math Calculator", "Evaluate expressions like 12+8= in suggestion bar", settings.inlineCalculatorEnabled, ink, muted, viewModel::setInlineCalculatorEnabled)
                    ToggleRow("Text Shortcuts", "Expand triggers like omw, brb, ty", settings.textShortcutsEnabled, ink, muted, viewModel::setTextShortcutsEnabled)
                    ToggleRow("Spell Check", "Highlight misspelled words while typing", settings.spellCheckEnabled, ink, muted, viewModel::setSpellCheckEnabled)
                    ToggleRow("Auto-Correction", "Automatically fix common typos on space", settings.autoCorrect, ink, muted, viewModel::setAutoCorrect)
                }

                // Ergonomics & Layout Toggles
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                ) {
                    Text("Keys, Toolbar & Ergonomics", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)
                    ToggleRow("Dedicated Emoji Button", "Gboard-style emoji key beside Spacebar", settings.emojiButtonEnabled, ink, muted, viewModel::setEmojiButtonEnabled)
                    ToggleRow("Number Row", "Always show 1–0 row above letters", settings.showNumberRow, ink, muted, viewModel::setShowNumberRow)
                    ToggleRow("Auto-Capitalize", "Capitalize start of sentences", settings.autoCapitalize, ink, muted, viewModel::setAutoCapitalize)
                    ToggleRow("Double-Space Period", "Tap space twice to insert period + space", settings.doubleSpacePeriod, ink, muted, viewModel::setDoubleSpacePeriod)
                    ToggleRow("Auto-Space Punctuation", "Add space automatically after comma & period", settings.autoSpaceAfterPunctuation, ink, muted, viewModel::setAutoSpaceAfterPunctuation)
                    ToggleRow("Spacebar Cursor Scrub", "Drag across Spacebar to move cursor", settings.cursorScrubEnabled, ink, muted, viewModel::setCursorScrubEnabled)
                    ToggleRow("Swipe / Glide Typing", "Slide finger across letters to type full words", settings.swipeTypingEnabled, ink, muted, viewModel::setSwipeTypingEnabled)
                    ToggleRow("Floating Key Popup", "Show enlarged letter bubble on press", settings.showKeyPopup, ink, muted, viewModel::setShowKeyPopup)
                    ToggleRow("Alternate Key Hints", "Show subtle secondary character hints", settings.showAltHints, ink, muted, viewModel::setShowAltHints)
                    ToggleRow("Dynamic App Theme", "Auto-adjust colors to active app & dark/light screen", settings.dynamicThemeEnabled, ink, muted, viewModel::setDynamicThemeEnabled)
                    ToggleRow("Comma Long-Press Quick Access", "Hold comma key to open quick settings", settings.commaLongPressEnabled, ink, muted, viewModel::setCommaLongPressEnabled)
                    ToggleRow("Fast Typing Mode", "Reduce key animations for lowest latency", settings.reduceMotionEnabled, ink, muted, viewModel::setReduceMotionEnabled)
                    ToggleRow("Collapse Top Toolbar", "Start minimized to a slim 10.dp pill", settings.toolbarCollapsed, ink, muted, viewModel::setToolbarCollapsed)
                    ToggleRow("Incognito Mode", "Pause clipboard history and prediction learning", settings.incognitoMode, ink, muted, viewModel::setIncognitoMode)
                }
            }

            2 -> {
                // Separate Theme Studio Tab (54 built-in + custom theme creator & auto-generator)
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        text = "Theme Studio · ${allThemes.size} Skins",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = ink,
                    )
                    ToggleRow(
                        title = "Dynamic App & Screen Theme",
                        subtitle = "Matches WhatsApp, YouTube, Mail, dark/light screen & wallpaper colors automatically",
                        checked = settings.dynamicThemeEnabled,
                        ink = ink,
                        muted = muted,
                        onCheckedChange = viewModel::setDynamicThemeEnabled,
                    )

                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Button(
                            onClick = { showCreator = !showCreator },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = ink),
                            shape = RoundedCornerShape(10.dp),
                        ) {
                            Text(if (showCreator) "Hide Creator" else "+ New Theme", fontSize = 12.sp)
                        }
                        Button(
                            onClick = { viewModel.autoGenerateAndApplyTheme() },
                            modifier = Modifier.weight(1f),
                            colors = ButtonDefaults.buttonColors(containerColor = crimson),
                            shape = RoundedCornerShape(10.dp),
                        ) {
                            Text("Auto-Generate", fontSize = 12.sp)
                        }
                    }

                    if (showCreator) {
                        val previewTheme = remember(draftName, draftDeckHex, draftKeyHex, draftAccentHex, draftTextHex, draftRadius) {
                            KeyboardThemes.buildCustomTheme(
                                id = "preview",
                                name = draftName,
                                deckHex = draftDeckHex,
                                keyFaceHex = draftKeyHex,
                                accentHex = draftAccentHex,
                                keyTextHex = draftTextHex,
                                cornerRadiusDp = draftRadius,
                            )
                        }
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(Color(0xFFF4F2EE))
                                .border(1.dp, hairline, RoundedCornerShape(12.dp))
                                .padding(12.dp),
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            Text("Create Custom Theme", fontSize = 14.sp, fontWeight = FontWeight.SemiBold, color = ink)

                            OutlinedTextField(
                                value = draftName,
                                onValueChange = { draftName = it },
                                label = { Text("Theme Name") },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )

                            LazyRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                val presets = listOf(
                                    listOf("Midnight", "#121826", "#232E45", "#38BDF8", "#F1F5F9"),
                                    listOf("Matcha", "#D8EFE8", "#F4FCFA", "#0D9488", "#134E4A"),
                                    listOf("Berry", "#2D1924", "#462839", "#FB7185", "#FFF1F2"),
                                    listOf("Amber", "#18181B", "#27272A", "#F59E0B", "#FAFAFA"),
                                )
                                items(presets) { p ->
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color.White)
                                            .border(1.dp, hairline, RoundedCornerShape(8.dp))
                                            .clickable {
                                                draftName = p[0]
                                                draftDeckHex = p[1]
                                                draftKeyHex = p[2]
                                                draftAccentHex = p[3]
                                                draftTextHex = p[4]
                                            }
                                            .padding(horizontal = 10.dp, vertical = 6.dp),
                                    ) {
                                        Text(p[0], fontSize = 11.sp, color = ink, fontWeight = FontWeight.Medium)
                                    }
                                }
                            }

                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(
                                    value = draftDeckHex,
                                    onValueChange = { draftDeckHex = it },
                                    label = { Text("Deck Hex") },
                                    singleLine = true,
                                    modifier = Modifier.weight(1f),
                                )
                                OutlinedTextField(
                                    value = draftKeyHex,
                                    onValueChange = { draftKeyHex = it },
                                    label = { Text("Key Hex") },
                                    singleLine = true,
                                    modifier = Modifier.weight(1f),
                                )
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                OutlinedTextField(
                                    value = draftAccentHex,
                                    onValueChange = { draftAccentHex = it },
                                    label = { Text("Accent Hex") },
                                    singleLine = true,
                                    modifier = Modifier.weight(1f),
                                )
                                OutlinedTextField(
                                    value = draftTextHex,
                                    onValueChange = { draftTextHex = it },
                                    label = { Text("Text Hex") },
                                    singleLine = true,
                                    modifier = Modifier.weight(1f),
                                )
                            }

                            SliderRow(
                                label = "Corner Radius",
                                valueText = "${draftRadius} dp",
                                value = draftRadius.toFloat(),
                                range = 4f..16f,
                                accent = crimson,
                            ) { draftRadius = it.toInt() }

                            // Live Mini-Preview
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(previewTheme.deckBg)
                                    .border(1.dp, previewTheme.deckBorder, RoundedCornerShape(10.dp))
                                    .padding(10.dp),
                                horizontalArrangement = Arrangement.spacedBy(6.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                listOf("Q", "W", "E", "R").forEach { key ->
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(38.dp)
                                            .clip(RoundedCornerShape(previewTheme.cornerRadiusDp.dp))
                                            .background(previewTheme.keyFace)
                                            .border(1.dp, previewTheme.keyBevel, RoundedCornerShape(previewTheme.cornerRadiusDp.dp)),
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        Text(key, color = previewTheme.keyText, fontWeight = FontWeight.Medium)
                                    }
                                }
                                Box(
                                    modifier = Modifier
                                        .weight(1.4f)
                                        .height(38.dp)
                                        .clip(RoundedCornerShape(previewTheme.cornerRadiusDp.dp))
                                        .background(previewTheme.accentFace),
                                    contentAlignment = Alignment.Center,
                                ) {
                                    Text("Go", color = previewTheme.accentText, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                }
                            }

                            Button(
                                onClick = {
                                    val saved: KeyboardThemeSpec = KeyboardThemes.buildCustomTheme(
                                        id = "custom_${System.currentTimeMillis()}",
                                        name = draftName,
                                        deckHex = draftDeckHex,
                                        keyFaceHex = draftKeyHex,
                                        accentHex = draftAccentHex,
                                        keyTextHex = draftTextHex,
                                        cornerRadiusDp = draftRadius,
                                    )
                                    viewModel.saveCustomTheme(saved)
                                    showCreator = false
                                },
                                modifier = Modifier.fillMaxWidth(),
                                colors = ButtonDefaults.buttonColors(containerColor = ink),
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                Text("Save & Apply Theme", fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                    }

                    OutlinedTextField(
                        value = themeQuery,
                        onValueChange = { themeQuery = it },
                        singleLine = true,
                        modifier = Modifier.fillMaxWidth(),
                        placeholder = { Text("Search skins or categories...") },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = crimson,
                            unfocusedBorderColor = hairline,
                        ),
                    )

                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(categories) { cat ->
                            val active = selectedCategory == cat
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (active) crimson else Color(0xFFF4F2EE))
                                    .clickable { selectedCategory = cat }
                                    .padding(horizontal = 12.dp, vertical = 7.dp),
                            ) {
                                Text(
                                    text = cat,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Medium,
                                    color = if (active) Color.White else ink,
                                )
                            }
                        }
                    }

                    filteredThemes.forEach { theme ->
                        val active = settings.skinId == theme.id
                        val isCustom = theme.category == "Custom"
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (active) Color(0xFFF4F2EE) else Color.Transparent)
                                .border(
                                    width = if (active) 1.5.dp else 1.dp,
                                    color = if (active) crimson else hairline,
                                    shape = RoundedCornerShape(12.dp),
                                )
                                .clickable { viewModel.setSkinId(theme.id) }
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Column(modifier = Modifier.weight(1f).padding(end = 10.dp)) {
                                Text(theme.name, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = ink)
                                Text("${theme.category} · ${theme.eraLabel}", fontSize = 11.sp, color = muted)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.deckBg).border(1.dp, hairline, CircleShape))
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.keyFace).border(1.dp, hairline, CircleShape))
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.accentFace))
                                if (isCustom) {
                                    Icon(
                                        imageVector = Icons.Default.Delete,
                                        contentDescription = "Delete custom theme",
                                        tint = muted,
                                        modifier = Modifier
                                            .size(18.dp)
                                            .clickable { viewModel.deleteCustomTheme(theme.id) },
                                    )
                                }
                            }
                        }
                    }

                    // Custom GIFs & Stickers Studio Card
                    val customMediaList = remember(settings.customMediaSerialized, mediaSearch) {
                        MediaCatalog.search(MediaCatalog.parseCustom(settings.customMediaSerialized), mediaSearch)
                    }
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color.White)
                            .border(1.dp, hairline, RoundedCornerShape(16.dp))
                            .padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Text("Custom GIFs & Stickers", fontSize = 16.sp, fontWeight = FontWeight.SemiBold, color = ink)
                        Text(
                            "Import GIF/PNG/WebP images from your phone or create quick sticker badges. They appear right inside the keyboard GIF & Stickers tabs.",
                            fontSize = 12.sp,
                            color = muted,
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            listOf(MediaKind.STICKER to "Sticker", MediaKind.GIF to "GIF").forEach { (kind, label) ->
                                val active = newMediaKind == kind
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(if (active) ink else Color(0xFFF4F2EE))
                                        .clickable { newMediaKind = kind }
                                        .padding(horizontal = 12.dp, vertical = 7.dp),
                                ) {
                                    Text(label, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, color = if (active) Color.White else ink)
                                }
                            }
                        }
                        OutlinedTextField(
                            value = newMediaTitle,
                            onValueChange = { newMediaTitle = it },
                            label = { Text("Title (e.g., Party Time)", fontSize = 12.sp) },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                        )
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            OutlinedTextField(
                                value = newMediaTags,
                                onValueChange = { newMediaTags = it },
                                label = { Text("Search tags", fontSize = 12.sp) },
                                singleLine = true,
                                modifier = Modifier.weight(1f),
                            )
                            OutlinedTextField(
                                value = newMediaEmoji,
                                onValueChange = { newMediaEmoji = it.take(4) },
                                label = { Text("Icon", fontSize = 12.sp) },
                                singleLine = true,
                                modifier = Modifier.size(width = 76.dp, height = 60.dp),
                            )
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                            Button(
                                onClick = { mediaPickerLauncher.launch("image/*") },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.buttonColors(containerColor = crimson, contentColor = Color.White),
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                Text("Import Image / GIF", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }
                            Button(
                                onClick = {
                                    if (newMediaTitle.isNotBlank()) {
                                        viewModel.createQuickSticker(newMediaTitle, newMediaEmoji, newMediaTags, newMediaKind)
                                        newMediaTitle = ""
                                        newMediaTags = ""
                                        Toast.makeText(context, "Saved custom badge!", Toast.LENGTH_SHORT).show()
                                    } else {
                                        Toast.makeText(context, "Enter a title first", Toast.LENGTH_SHORT).show()
                                    }
                                },
                                modifier = Modifier.weight(1f),
                                colors = ButtonDefaults.buttonColors(containerColor = ink, contentColor = Color.White),
                                shape = RoundedCornerShape(10.dp),
                            ) {
                                Text("Create Badge", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            }
                        }
                        if (settings.customMediaSerialized.isNotBlank()) {
                            OutlinedTextField(
                                value = mediaSearch,
                                onValueChange = { mediaSearch = it },
                                label = { Text("Search my GIFs & stickers", fontSize = 12.sp) },
                                singleLine = true,
                                modifier = Modifier.fillMaxWidth(),
                            )
                            customMediaList.forEach { item ->
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFFFAF8F5))
                                        .border(1.dp, hairline, RoundedCornerShape(10.dp))
                                        .padding(horizontal = 12.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                ) {
                                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        Text(item.emoji, fontSize = 20.sp)
                                        Column {
                                            Text(item.title, fontSize = 13.sp, fontWeight = FontWeight.Medium, color = ink)
                                            Text("${item.kind.name} · ${item.tags}", fontSize = 11.sp, color = muted)
                                        }
                                    }
                                    Icon(
                                        imageVector = Icons.Default.Delete,
                                        contentDescription = "Delete custom media",
                                        tint = muted,
                                        modifier = Modifier
                                            .size(18.dp)
                                            .clickable { viewModel.deleteCustomMedia(item.id) },
                                    )
                                }
                            }
                        }
                    }
                }
            }

            else -> {
                // About & Support Card
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color.White)
                        .border(1.dp, hairline, RoundedCornerShape(16.dp))
                        .padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Text(
                        text = "TypeCraft IME",
                        fontSize = 22.sp,
                        fontFamily = FontFamily.Serif,
                        fontWeight = FontWeight.SemiBold,
                        color = ink,
                    )
                    Text(
                        text = "Version 2.0 · Mechanical typewriter & smart hybrid keyboard with full emoji picker, hands-free voice typing, accurate auto-correction, and writing assistance.",
                        fontSize = 13.sp,
                        color = muted,
                        lineHeight = 19.sp,
                    )
                    HorizontalDivider(color = hairline)
                    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text("Developer", fontSize = 13.sp, color = muted)
                            Text("Vishal Rana", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = ink)
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text("Origin", fontSize = 13.sp, color = muted)
                            Text("Made in India 🇮🇳", fontSize = 13.sp, fontWeight = FontWeight.SemiBold, color = ink)
                        }
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text("Built-in Skins", fontSize = 13.sp, color = muted)
                            Text("${KeyboardThemes.all.size} + Custom", fontSize = 13.sp, fontWeight = FontWeight.Medium, color = ink)
                        }
                    }
                    HorizontalDivider(color = hairline)
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xFFFAF8F5))
                            .border(1.dp, hairline, RoundedCornerShape(12.dp))
                            .padding(12.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Text("UPI ID (Buy Me a Coffee)", fontSize = 11.sp, color = muted)
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Text(
                                text = DEVELOPER_UPI_ID,
                                fontSize = 13.sp,
                                fontFamily = FontFamily.Monospace,
                                fontWeight = FontWeight.SemiBold,
                                color = ink,
                            )
                            Text(
                                text = "Copy",
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold,
                                color = crimson,
                                modifier = Modifier.clickable {
                                    clipboard.setText(AnnotatedString(DEVELOPER_UPI_ID))
                                    Toast.makeText(context, "Copied UPI ID: $DEVELOPER_UPI_ID", Toast.LENGTH_SHORT).show()
                                },
                            )
                        }
                    }
                    Button(
                        onClick = { showCoffeeDialog = true },
                        modifier = Modifier.fillMaxWidth(),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = Color(0xFFFFDD00),
                            contentColor = ink,
                        ),
                        shape = RoundedCornerShape(12.dp),
                    ) {
                        Text(
                            text = "☕  Buy Me a Coffee (UPI)",
                            fontSize = 14.sp,
                            fontWeight = FontWeight.Bold,
                        )
                    }
                }
            }
        }
    }

    if (showCoffeeDialog) {
        AlertDialog(
            onDismissRequest = { showCoffeeDialog = false },
            title = { Text("Buy Me a Coffee", fontWeight = FontWeight.SemiBold) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text(
                        "Support Vishal Rana (Made in India 🇮🇳) via UPI:",
                        fontSize = 13.sp,
                        lineHeight = 19.sp,
                    )
                    Text(
                        DEVELOPER_UPI_ID,
                        fontSize = 14.sp,
                        fontFamily = FontFamily.Monospace,
                        fontWeight = FontWeight.Bold,
                        color = ink,
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                clipboard.setText(AnnotatedString(DEVELOPER_UPI_ID))
                                Toast.makeText(context, "Copied UPI ID", Toast.LENGTH_SHORT).show()
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFF4F2EE), contentColor = ink),
                            shape = RoundedCornerShape(8.dp),
                        ) {
                            Text("Copy UPI", fontSize = 12.sp)
                        }
                        Button(
                            onClick = {
                                val opened = runCatching {
                                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(DEVELOPER_UPI_URI)))
                                }.isSuccess
                                if (!opened) {
                                    Toast.makeText(context, "No UPI app found. Copy $DEVELOPER_UPI_ID", Toast.LENGTH_SHORT).show()
                                }
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFFFDD00), contentColor = ink),
                            shape = RoundedCornerShape(8.dp),
                        ) {
                            Text("Pay via UPI", fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                        }
                    }
                }
            },
            confirmButton = {
                TextButton(onClick = { showCoffeeDialog = false }) {
                    Text("Close", color = crimson, fontWeight = FontWeight.SemiBold)
                }
            },
        )
    }
}

@Composable
private fun ToggleRow(
    title: String,
    subtitle: String,
    checked: Boolean,
    ink: Color,
    muted: Color,
    onCheckedChange: (Boolean) -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.SpaceBetween,
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(title, fontSize = 13.sp, fontWeight = FontWeight.Medium, color = ink)
            Text(subtitle, fontSize = 11.sp, color = muted)
        }
        Switch(checked = checked, onCheckedChange = onCheckedChange)
    }
}

@Composable
private fun SetupStepRow(
    stepLabel: String,
    detail: String,
    done: Boolean,
    buttonLabel: String,
    crimson: Color,
    ink: Color,
    muted: Color,
    onClick: () -> Unit,
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
    ) {
        Column(modifier = Modifier.weight(1f).padding(end = 12.dp)) {
            Text(stepLabel, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = ink)
            Spacer(Modifier.height(2.dp))
            Text(detail, fontSize = 12.sp, color = muted, lineHeight = 16.sp)
        }
        Button(
            onClick = onClick,
            colors = ButtonDefaults.buttonColors(
                containerColor = if (done) Color(0xFF1F6E43) else crimson,
                contentColor = Color.White,
            ),
            shape = RoundedCornerShape(10.dp),
        ) {
            Text(buttonLabel, fontSize = 12.sp, maxLines = 1)
        }
    }
}

@Composable
private fun SliderRow(
    label: String,
    valueText: String,
    value: Float,
    range: ClosedFloatingPointRange<Float>,
    accent: Color,
    onValueChange: (Float) -> Unit,
) {
    Column {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            Text(label, fontSize = 13.sp, color = Color(0xFF57534E))
            Text(valueText, fontSize = 13.sp, fontFamily = FontFamily.Monospace, color = Color(0xFF171717))
        }
        Slider(
            value = value,
            onValueChange = onValueChange,
            valueRange = range,
            colors = SliderDefaults.colors(
                thumbColor = Color(0xFF171717),
                activeTrackColor = accent,
            ),
        )
    }
}
