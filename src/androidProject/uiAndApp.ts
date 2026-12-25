import { AndroidProjectFile } from './buildAndConfig';

export const UI_AND_APP_FILES: AndroidProjectFile[] = [
  {
    path: 'app/src/main/java/com/typecraft/ime/theme/KeyboardThemes.kt',
    language: 'kotlin',
    category: 'UI & Themes',
    description: 'Defines the 4 curated hot-swappable themes: Olivetti Cream, Retro Macintosh, Cyberpunk Translucent, and Matte Stealth.',
    content: `package com.typecraft.ime.theme

import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontStyle
import com.typecraft.ime.data.ThemeId

data class KeyboardThemeSpec(
    val id: ThemeId,
    val name: String,
    val eraLabel: String,
    val deckBg: Color,
    val deckBorder: Color,
    val toolbarBg: Color,
    val toolbarText: Color,
    val toolbarMuted: Color,
    val keyFace: Color,
    val keyBevel: Color,
    val keyText: Color,
    val keyBorder: Color,
    val keyDishHighlight: Color,
    val modifierFace: Color,
    val modifierBevel: Color,
    val modifierText: Color,
    val accentFace: Color,
    val accentBevel: Color,
    val accentText: Color,
    val popupBg: Color,
    val popupText: Color,
    val popupBorder: Color,
    val fontFamily: FontFamily = FontFamily.SansSerif,
    val legendFontStyle: FontStyle = FontStyle.Normal,
    val glowBorder: Color? = null,
)

object KeyboardThemes {

    val OlivettiCream = KeyboardThemeSpec(
        id = ThemeId.OLIVETTI,
        name = "1950s Olivetti Cream",
        eraLabel = "Ivrea, 1954",
        deckBg = Color(0xFFDFD9CC),
        deckBorder = Color(0xFFC7BFAF),
        toolbarBg = Color(0xFFD4CEC0),
        toolbarText = Color(0xFF23201B),
        toolbarMuted = Color(0xFF635C51),
        keyFace = Color(0xFFF6F2E8),
        keyBevel = Color(0xFFBCB3A1),
        keyText = Color(0xFF221F1A),
        keyBorder = Color(0x24221F1A),
        keyDishHighlight = Color(0xD8FFFFFF),
        modifierFace = Color(0xFFCFC8B8),
        modifierBevel = Color(0xFF9A9180),
        modifierText = Color(0xFF2A2620),
        accentFace = Color(0xFFC2312B),
        accentBevel = Color(0xFF811D18),
        accentText = Color(0xFFFAF7F0),
        popupBg = Color(0xFFF9F6EE),
        popupText = Color(0xFF1F1C17),
        popupBorder = Color(0xFFB3AA98),
        fontFamily = FontFamily.Serif,
    )

    val RetroMacintosh = KeyboardThemeSpec(
        id = ThemeId.MACINTOSH,
        name = "Retro Macintosh",
        eraLabel = "Cupertino, 1984",
        deckBg = Color(0xFFC8C5BA),
        deckBorder = Color(0xFFABA79B),
        toolbarBg = Color(0xFFBDBAAF),
        toolbarText = Color(0xFF1F1E1C),
        toolbarMuted = Color(0xFF58554E),
        keyFace = Color(0xFFEAE6DA),
        keyBevel = Color(0xFF9F9A8B),
        keyText = Color(0xFF1E1E1D),
        keyBorder = Color(0x2E1E1E1D),
        keyDishHighlight = Color(0xBFFFFFFF),
        modifierFace = Color(0xFFD5D0C3),
        modifierBevel = Color(0xFF8F8A7B),
        modifierText = Color(0xFF262522),
        accentFace = Color(0xFF3E4756),
        accentBevel = Color(0xFF232934),
        accentText = Color(0xFFF5F3EE),
        popupBg = Color(0xFFF1EDE2),
        popupText = Color(0xFF1C1B19),
        popupBorder = Color(0xFF979284),
        fontFamily = FontFamily.SansSerif,
        legendFontStyle = FontStyle.Italic,
    )

    val CyberpunkTranslucent = KeyboardThemeSpec(
        id = ThemeId.CYBERPUNK,
        name = "Cyberpunk Translucent",
        eraLabel = "Neo-Tokyo Deck",
        deckBg = Color(0xFF11141E),
        deckBorder = Color(0xFF1E2A42),
        toolbarBg = Color(0xFF0D1018),
        toolbarText = Color(0xFFE2F6FF),
        toolbarMuted = Color(0xFF7894B2),
        keyFace = Color(0xE01A2132),
        keyBevel = Color(0xFF0A0F1A),
        keyText = Color(0xFFA5F3FC),
        keyBorder = Color(0x6B22D3EE),
        keyDishHighlight = Color(0x3867E8F9),
        modifierFace = Color(0xE621162E),
        modifierBevel = Color(0xFF120A1E),
        modifierText = Color(0xFFF0ABFC),
        accentFace = Color(0xFF0E7490),
        accentBevel = Color(0xFF083344),
        accentText = Color(0xFFECFEFF),
        popupBg = Color(0xFF131B2E),
        popupText = Color(0xFF67E8F9),
        popupBorder = Color(0xFF22D3EE),
        fontFamily = FontFamily.Monospace,
        glowBorder = Color(0x6622D3EE),
    )

    val MatteStealth = KeyboardThemeSpec(
        id = ThemeId.STEALTH,
        name = "Matte Stealth",
        eraLabel = "Obsidian Series",
        deckBg = Color(0xFF151517),
        deckBorder = Color(0xFF28282C),
        toolbarBg = Color(0xFF101012),
        toolbarText = Color(0xFFF4F4F5),
        toolbarMuted = Color(0xFF8D8D96),
        keyFace = Color(0xFF26262A),
        keyBevel = Color(0xFF0C0C0E),
        keyText = Color(0xFFFAFAFA),
        keyBorder = Color(0x14FFFFFF),
        keyDishHighlight = Color(0x14FFFFFF),
        modifierFace = Color(0xFF1C1C20),
        modifierBevel = Color(0xFF09090B),
        modifierText = Color(0xFFD4D4D8),
        accentFace = Color(0xFFE65C1C),
        accentBevel = Color(0xFF9A370B),
        accentText = Color(0xFFFFFFFF),
        popupBg = Color(0xFF2F2F35),
        popupText = Color(0xFFFFFFFF),
        popupBorder = Color(0xFF52525B),
        fontFamily = FontFamily.SansSerif,
    )

    val all: List<KeyboardThemeSpec> = listOf(
        OlivettiCream,
        RetroMacintosh,
        CyberpunkTranslucent,
        MatteStealth,
    )

    fun forId(id: ThemeId): KeyboardThemeSpec = when (id) {
        ThemeId.OLIVETTI -> OlivettiCream
        ThemeId.MACINTOSH -> RetroMacintosh
        ThemeId.CYBERPUNK -> CyberpunkTranslucent
        ThemeId.STEALTH -> MatteStealth
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ui/keyboard/MechanicalKeycap.kt',
    language: 'kotlin',
    category: 'UI & Themes',
    description: 'Custom 3D keycap Composable with bevel lip collapse, spring() 3.dp travel on PointerEventType.Press, floating popup, and long-press alternate characters.',
    content: `package com.typecraft.ime.ui.keyboard

import androidx.compose.animation.core.Spring
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.PointerEventType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Popup
import com.typecraft.ime.theme.KeyboardThemeSpec
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

enum class KeyVariant {
    DEFAULT,
    MODIFIER,
    ACCENT,
}

@Composable
fun MechanicalKeycap(
    label: String,
    theme: KeyboardThemeSpec,
    keyHeight: Dp,
    modifier: Modifier = Modifier,
    popupText: String? = label,
    alternates: List<String> = emptyList(),
    variant: KeyVariant = KeyVariant.DEFAULT,
    activeState: Boolean = false,
    showPopup: Boolean = true,
    onPressStart: () -> Unit = {},
    onTrigger: (overrideChar: String?) -> Unit,
    onLongPressRepeatStart: (() -> Unit)? = null,
    onLongPressRepeatEnd: (() -> Unit)? = null,
    content: (@Composable () -> Unit)? = null,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current

    var isPressed by remember { mutableStateOf(false) }
    var showAltMenu by remember { mutableStateOf(false) }
    var selectedAltIndex by remember { mutableIntStateOf(0) }
    var longPressTriggered by remember { mutableStateOf(false) }
    var repeatActive by remember { mutableStateOf(false) }
    var longPressJob by remember { mutableStateOf<Job?>(null) }

    val targetOffsetY by animateDpAsState(
        targetValue = if (isPressed) 3.dp else 0.dp,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessHigh,
        ),
        label = "keycapTravel",
    )

    val bevelHeightDp by animateDpAsState(
        targetValue = if (isPressed) 1.dp else 4.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "keycapBevel",
    )

    val faceColor = when (variant) {
        KeyVariant.ACCENT -> theme.accentFace
        KeyVariant.MODIFIER -> theme.modifierFace
        KeyVariant.DEFAULT -> theme.keyFace
    }
    val bevelColor = when (variant) {
        KeyVariant.ACCENT -> theme.accentBevel
        KeyVariant.MODIFIER -> theme.modifierBevel
        KeyVariant.DEFAULT -> theme.keyBevel
    }
    val textColor = when (variant) {
        KeyVariant.ACCENT -> theme.accentText
        KeyVariant.MODIFIER -> theme.modifierText
        KeyVariant.DEFAULT -> theme.keyText
    }
    val borderColor = if (activeState) theme.accentFace else theme.keyBorder

    val latestOnPressStart by rememberUpdatedState(onPressStart)
    val latestOnTrigger by rememberUpdatedState(onTrigger)
    val latestOnRepeatStart by rememberUpdatedState(onLongPressRepeatStart)
    val latestOnRepeatEnd by rememberUpdatedState(onLongPressRepeatEnd)
    val latestAlternates by rememberUpdatedState(alternates)

    val cornerRadius = theme.cornerRadiusDp.dp

    Box(
        modifier = modifier
            .height(keyHeight + 4.dp)
            .pointerInput(label, onLongPressRepeatStart != null) {
                awaitPointerEventScope {
                    while (true) {
                        val event = awaitPointerEvent()
                        val altList = latestAlternates
                        val altMenuWidthPx = with(density) { (altList.size * 38).dp.toPx() }
                        when (event.type) {
                            PointerEventType.Press -> {
                                isPressed = true
                                longPressTriggered = false
                                selectedAltIndex = 0
                                latestOnPressStart()

                                longPressJob?.cancel()
                                if (latestOnRepeatStart != null) {
                                    longPressJob = scope.launch {
                                        delay(380L)
                                        longPressTriggered = true
                                        repeatActive = true
                                        latestOnRepeatStart?.invoke()
                                    }
                                } else if (altList.isNotEmpty()) {
                                    longPressJob = scope.launch {
                                        delay(380L)
                                        longPressTriggered = true
                                        showAltMenu = true
                                    }
                                }
                            }

                            PointerEventType.Move -> {
                                if (showAltMenu && altList.isNotEmpty()) {
                                    val x = event.changes.firstOrNull()?.position?.x ?: 0f
                                    val normalized = ((x + altMenuWidthPx / 2f) / altMenuWidthPx).coerceIn(0f, 0.999f)
                                    selectedAltIndex = (normalized * altList.size).toInt()
                                        .coerceIn(0, altList.lastIndex)
                                }
                            }

                            PointerEventType.Release -> {
                                longPressJob?.cancel()
                                longPressJob = null
                                isPressed = false
                                if (repeatActive) {
                                    repeatActive = false
                                    latestOnRepeatEnd?.invoke()
                                } else if (showAltMenu && altList.isNotEmpty()) {
                                    val picked = altList[selectedAltIndex]
                                    showAltMenu = false
                                    latestOnTrigger(picked)
                                } else if (!longPressTriggered) {
                                    latestOnTrigger(null)
                                }
                            }

                            else -> Unit
                        }
                    }
                }
            }
    ) {
        // 3D Bottom Bevel / Lip
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .height(keyHeight)
                .offset(y = -(4.dp - bevelHeightDp).coerceAtLeast(0.dp))
                .clip(RoundedCornerShape(cornerRadius))
                .background(bevelColor)
        )

        // Movable Keycap Face
        Box(
            modifier = Modifier
                .align(Alignment.TopCenter)
                .fillMaxWidth()
                .height(keyHeight)
                .graphicsLayer { translationY = with(density) { targetOffsetY.toPx() } }
                .clip(RoundedCornerShape(cornerRadius))
                .background(faceColor)
                .border(
                    width = if (theme.glowBorder != null || activeState) 1.dp else 0.75.dp,
                    color = borderColor,
                    shape = RoundedCornerShape(cornerRadius),
                )
                .drawBehind {
                    // Subtle top-inner keydish specular highlight
                    drawRoundRect(
                        color = theme.keyDishHighlight,
                        topLeft = Offset(1.dp.toPx(), 1.dp.toPx()),
                        size = Size(size.width - 2.dp.toPx(), 2.dp.toPx()),
                        cornerRadius = CornerRadius(cornerRadius.toPx()),
                    )
                },
            contentAlignment = Alignment.Center,
        ) {
            if (content != null) {
                content()
            } else {
                Text(
                    text = label,
                    color = textColor,
                    fontSize = if (variant == KeyVariant.DEFAULT) 19.sp else 12.sp,
                    fontWeight = if (variant == KeyVariant.DEFAULT) FontWeight.Medium else FontWeight.SemiBold,
                    fontFamily = if (variant == KeyVariant.DEFAULT) theme.fontFamily else null,
                    fontStyle = if (variant == KeyVariant.DEFAULT) theme.legendFontStyle else androidx.compose.ui.text.font.FontStyle.Normal,
                )
            }

            if (alternates.isNotEmpty() && variant == KeyVariant.DEFAULT) {
                Text(
                    text = alternates.first(),
                    color = textColor.copy(alpha = 0.45f),
                    fontSize = 8.sp,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(top = 2.dp, end = 4.dp),
                )
            }
        }

        // Floating Key Popup Preview
        if (isPressed && showPopup && popupText != null && !showAltMenu) {
            val yOffsetPx = with(density) { -((keyHeight + 14.dp).roundToPx()) }
            Popup(
                alignment = Alignment.TopCenter,
                offset = IntOffset(0, yOffsetPx),
            ) {
                Box(
                    modifier = Modifier
                        .widthIn(min = 46.dp)
                        .height(50.dp)
                        .shadow(8.dp, RoundedCornerShape(10.dp))
                        .clip(RoundedCornerShape(10.dp))
                        .background(theme.popupBg)
                        .border(1.dp, theme.popupBorder, RoundedCornerShape(10.dp))
                        .padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = popupText,
                        color = theme.popupText,
                        fontSize = 24.sp,
                        fontWeight = FontWeight.SemiBold,
                        fontFamily = theme.fontFamily,
                    )
                }
            }
        }

        // Long-press Alternate Character Strip
        if (showAltMenu && alternates.isNotEmpty()) {
            val yOffsetPx = with(density) { -((keyHeight + 14.dp).roundToPx()) }
            Popup(
                alignment = Alignment.TopCenter,
                offset = IntOffset(0, yOffsetPx),
            ) {
                Row(
                    modifier = Modifier
                        .shadow(12.dp, RoundedCornerShape(12.dp))
                        .clip(RoundedCornerShape(12.dp))
                        .background(theme.popupBg)
                        .border(1.dp, theme.popupBorder, RoundedCornerShape(12.dp))
                        .padding(4.dp),
                    horizontalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    alternates.forEachIndexed { index, alt ->
                        val selected = index == selectedAltIndex
                        Box(
                            modifier = Modifier
                                .widthIn(min = 34.dp)
                                .height(40.dp)
                                .clip(RoundedCornerShape(8.dp))
                                .background(if (selected) theme.accentFace else Color.Transparent)
                                .padding(horizontal = 6.dp),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                text = alt,
                                color = if (selected) theme.accentText else theme.popupText,
                                fontSize = 19.sp,
                                fontWeight = FontWeight.Medium,
                                fontFamily = theme.fontFamily,
                            )
                        }
                    }
                }
            }
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ui/keyboard/TypeCraftKeyboardView.kt',
    language: 'kotlin',
    category: 'UI & Themes',
    description: 'Complete keyboard surface with top utility bar, theme drawer, clipboard history, WPM counter, QWERTY/?123/=\\< layouts, and spacebar cursor scrubbing.',
    content: `package com.typecraft.ime.ui.keyboard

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
                text = "\$wpm WPM",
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
                        text = "Clipboard (\${clipboardItems.size}/10)",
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
                    androidx.compose.runtime.key("num-\$num") {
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
                    androidx.compose.runtime.key("\$layout-r1-\$raw") {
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
                        label = if (layout == KeyboardLayout.SYMBOLS) "=\\\\<" else "?123",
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
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ui/MainActivity.kt',
    language: 'kotlin',
    category: 'Companion App',
    description: 'Companion Material 3 activity refreshing IME enable/selection state on resume.',
    content: `package com.typecraft.ime.ui

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.graphics.Color
import com.typecraft.ime.ui.companion.CompanionScreen
import com.typecraft.ime.ui.companion.CompanionViewModel

class MainActivity : ComponentActivity() {

    private val viewModel: CompanionViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        setContent {
            MaterialTheme {
                Surface(color = Color(0xFFF4F2EE)) {
                    CompanionScreen(viewModel = viewModel)
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        viewModel.refreshImeStatus()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ui/companion/CompanionViewModel.kt',
    language: 'kotlin',
    category: 'Companion App',
    description: 'MVVM ViewModel querying InputMethodManager status and updating DataStore Preferences.',
    content: `package com.typecraft.ime.ui.companion

import android.app.Application
import android.content.Context
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.typecraft.ime.TypeCraftApp
import com.typecraft.ime.data.KeyboardSettings
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.data.ThemeId
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

data class ImeSetupStatus(
    val isEnabled: Boolean = false,
    val isSelected: Boolean = false,
)

class CompanionViewModel(application: Application) : AndroidViewModel(application) {

    private val prefsRepo = (application as TypeCraftApp).preferencesRepository

    val settings: StateFlow<KeyboardSettings> = prefsRepo.settingsFlow.stateIn(
        scope = viewModelScope,
        started = SharingStarted.WhileSubscribed(5000),
        initialValue = KeyboardSettings(),
    )

    private val _imeStatus = MutableStateFlow(ImeSetupStatus())
    val imeStatus: StateFlow<ImeSetupStatus> = _imeStatus.asStateFlow()

    init {
        refreshImeStatus()
    }

    fun refreshImeStatus() {
        val app = getApplication<Application>()
        val imm = app.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        val pkg = app.packageName
        val enabled = imm.enabledInputMethodList.any { it.packageName == pkg }
        val defaultIme = Settings.Secure.getString(
            app.contentResolver,
            Settings.Secure.DEFAULT_INPUT_METHOD,
        ).orEmpty()
        val selected = defaultIme.startsWith("\$pkg/")
        _imeStatus.value = ImeSetupStatus(isEnabled = enabled, isSelected = selected)
    }

    fun setTheme(themeId: ThemeId) = viewModelScope.launch { prefsRepo.setTheme(themeId) }
    fun setSkinId(skinId: String) = viewModelScope.launch { prefsRepo.setSkinId(skinId) }
    fun setSoundProfile(profile: SoundProfile) = viewModelScope.launch { prefsRepo.setSoundProfile(profile) }
    fun setSoundEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSoundEnabled(enabled) }
    fun setVolume(volume: Float) = viewModelScope.launch { prefsRepo.setVolume(volume) }
    fun setHapticEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setHapticEnabled(enabled) }
    fun setHapticStrength(strength: Float) = viewModelScope.launch { prefsRepo.setHapticStrength(strength) }
    fun setKeyHeightDp(heightDp: Int) = viewModelScope.launch { prefsRepo.setKeyHeightDp(heightDp) }
    fun setShowKeyPopup(show: Boolean) = viewModelScope.launch { prefsRepo.setShowKeyPopup(show) }
}
`,
  },
  {
    path: 'app/src/main/java/com/typecraft/ime/ui/companion/CompanionScreen.kt',
    language: 'kotlin',
    category: 'Companion App',
    description: '2-Step Setup Wizard, vintage paper Live Typewriter Playground, and Customization Studio built with Material 3 Compose.',
    content: `package com.typecraft.ime.ui.companion

import android.content.Context
import android.content.Intent
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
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
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.typecraft.ime.data.SoundProfile
import com.typecraft.ime.theme.KeyboardThemes

@Composable
fun CompanionScreen(viewModel: CompanionViewModel) {
    val context = LocalContext.current
    val settings by viewModel.settings.collectAsState()
    val status by viewModel.imeStatus.collectAsState()
    var testText by remember { mutableStateOf("Tap here to test your mechanical switches and keycap travel.") }

    val paperBg = Color(0xFFFBF9F3)
    val ink = Color(0xFF171717)
    val muted = Color(0xFF57534E)
    val crimson = Color(0xFFB92B27)
    val hairline = Color(0x18171717)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFFF4F2EE))
            .safeDrawingPadding()
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 20.dp, vertical = 24.dp),
        verticalArrangement = Arrangement.spacedBy(24.dp),
    ) {
        // Header
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            Text(
                text = "TypeCraft IME",
                fontSize = 30.sp,
                fontFamily = FontFamily.Serif,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )
            Text(
                text = "Enable the keyboard, choose your switch acoustics, and test every keycap below.",
                fontSize = 14.sp,
                color = muted,
                lineHeight = 20.sp,
            )
        }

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
            Text(
                text = "01. Setup Wizard",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )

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
            Text(
                text = "02. Live Typewriter Playground",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )
            OutlinedTextField(
                value = testText,
                onValueChange = { testText = it },
                modifier = Modifier
                    .fillMaxWidth()
                    .height(140.dp),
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
        }

        // 3. Customization Studio
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color.White)
                .border(1.dp, hairline, RoundedCornerShape(16.dp))
                .padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Text(
                text = "03. Customization Studio",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold,
                color = ink,
            )

            // Themes
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Keycap Theme", fontSize = 13.sp, fontWeight = FontWeight.Medium, color = muted)
                KeyboardThemes.all.take(12).forEach { theme ->
                    val active = settings.skinId == theme.id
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
                        Column {
                            Text(theme.name, fontSize = 14.sp, fontWeight = FontWeight.Medium, color = ink)
                            Text(theme.eraLabel, fontSize = 12.sp, color = muted)
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Box(Modifier.size(16.dp).clip(CircleShape).background(theme.keyFace).border(1.dp, hairline, CircleShape))
                            Box(Modifier.size(16.dp).clip(CircleShape).background(theme.accentFace))
                        }
                    }
                }
            }

            HorizontalDivider(color = hairline)

            // Sound Profile
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("Switch Sound Profile", fontSize = 13.sp, fontWeight = FontWeight.Medium, color = muted)
                SoundProfile.entries.forEach { profile ->
                    val active = settings.soundProfile == profile
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) Color(0xFFF4F2EE) else Color.Transparent)
                            .border(1.dp, if (active) ink else hairline, RoundedCornerShape(10.dp))
                            .clickable { viewModel.setSoundProfile(profile) }
                            .padding(horizontal = 14.dp, vertical = 11.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                    ) {
                        Text(profile.displayName, fontSize = 14.sp, color = ink, fontWeight = if (active) FontWeight.SemiBold else FontWeight.Normal)
                        if (active) {
                            Icon(Icons.Default.CheckCircle, contentDescription = null, tint = crimson, modifier = Modifier.size(18.dp))
                        }
                    }
                }
            }

            HorizontalDivider(color = hairline)

            // Toggles & Sliders
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Keystroke Audio", fontSize = 14.sp, color = ink)
                Switch(checked = settings.soundEnabled, onCheckedChange = viewModel::setSoundEnabled)
            }

            SliderRow(
                label = "Switch Volume",
                valueText = "\${(settings.volume * 100).toInt()}%",
                value = settings.volume,
                range = 0f..1f,
                accent = crimson,
                onValueChange = viewModel::setVolume,
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Tactile Haptics", fontSize = 14.sp, color = ink)
                Switch(checked = settings.hapticEnabled, onCheckedChange = viewModel::setHapticEnabled)
            }

            SliderRow(
                label = "Haptic Strength",
                valueText = "\${(settings.hapticStrength * 100).toInt()}%",
                value = settings.hapticStrength,
                range = 0f..1f,
                accent = crimson,
                onValueChange = viewModel::setHapticStrength,
            )

            SliderRow(
                label = "Key Height",
                valueText = "\${settings.keyHeightDp} dp",
                value = settings.keyHeightDp.toFloat(),
                range = 42f..64f,
                accent = crimson,
                onValueChange = { viewModel.setKeyHeightDp(it.toInt()) },
            )

            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Text("Floating Key Popup", fontSize = 14.sp, color = ink)
                Switch(checked = settings.showKeyPopup, onCheckedChange = viewModel::setShowKeyPopup)
            }
        }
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
`,
  },
];
