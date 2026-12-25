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
import androidx.compose.runtime.LaunchedEffect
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
    showAltHints: Boolean = true,
    altHintOverride: String? = null,
    longPressDigit: String? = null,
    resetToken: Int = 0,
    longPressDelayMs: Long = 360L,
    reduceMotion: Boolean = false,
    onPressStart: () -> Unit = {},
    onTrigger: (overrideChar: String?) -> Unit,
    onSwipeLeft: (() -> Unit)? = null,
    onCustomLongPress: (() -> Unit)? = null,
    onLongPressRepeatStart: (() -> Unit)? = null,
    onLongPressRepeatEnd: (() -> Unit)? = null,
    content: (@Composable () -> Unit)? = null,
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current

    var isPressed by remember { mutableStateOf(false) }
    var showAltMenu by remember { mutableStateOf(false) }
    var longPressDigitActive by remember { mutableStateOf(false) }
    var selectedAltIndex by remember { mutableIntStateOf(0) }
    var longPressTriggered by remember { mutableStateOf(false) }
    var repeatActive by remember { mutableStateOf(false) }
    var longPressJob by remember { mutableStateOf<Job?>(null) }

    LaunchedEffect(resetToken) {
        longPressJob?.cancel()
        longPressJob = null
        isPressed = false
        showAltMenu = false
        longPressDigitActive = false
        longPressTriggered = false
        repeatActive = false
    }

    val animatedOffsetY by animateDpAsState(
        targetValue = if (isPressed) 3.dp else 0.dp,
        animationSpec = spring(
            dampingRatio = Spring.DampingRatioMediumBouncy,
            stiffness = Spring.StiffnessHigh,
        ),
        label = "keycapTravel",
    )
    val targetOffsetY = if (reduceMotion) (if (isPressed) 3.dp else 0.dp) else animatedOffsetY

    val animatedBevelHeightDp by animateDpAsState(
        targetValue = if (isPressed) 1.dp else 4.dp,
        animationSpec = spring(stiffness = Spring.StiffnessHigh),
        label = "keycapBevel",
    )
    val bevelHeightDp = if (reduceMotion) (if (isPressed) 1.dp else 4.dp) else animatedBevelHeightDp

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
    val latestOnSwipeLeft by rememberUpdatedState(onSwipeLeft)
    val latestOnCustomLongPress by rememberUpdatedState(onCustomLongPress)
    val latestOnRepeatStart by rememberUpdatedState(onLongPressRepeatStart)
    val latestOnRepeatEnd by rememberUpdatedState(onLongPressRepeatEnd)
    val latestAlternates by rememberUpdatedState(alternates)
    val latestLongPressDigit by rememberUpdatedState(longPressDigit)
    val latestDelayMs by rememberUpdatedState(longPressDelayMs)

    val cornerRadius = theme.cornerRadiusDp.dp
    val swipeLeftThresholdPx = with(density) { 28.dp.toPx() }

    Box(
        modifier = modifier
            .height(keyHeight + 4.dp)
            .pointerInput(
                label,
                onLongPressRepeatStart != null,
                onCustomLongPress != null,
                onSwipeLeft != null,
                longPressDigit != null,
            ) {
                awaitPointerEventScope {
                    var pressStartX = 0f
                    var swipedLeft = false
                    while (true) {
                        val event = awaitPointerEvent()
                        val altList = latestAlternates
                        val lpDigit = latestLongPressDigit
                        val altMenuWidthPx = with(density) { (altList.size * 38).dp.toPx() }
                        when (event.type) {
                            PointerEventType.Press -> {
                                isPressed = true
                                longPressTriggered = false
                                longPressDigitActive = false
                                swipedLeft = false
                                selectedAltIndex = 0
                                pressStartX = event.changes.firstOrNull()?.position?.x ?: 0f
                                latestOnPressStart()

                                longPressJob?.cancel()
                                if (latestOnRepeatStart != null) {
                                    longPressJob = scope.launch {
                                        delay(latestDelayMs)
                                        longPressTriggered = true
                                        repeatActive = true
                                        latestOnRepeatStart?.invoke()
                                    }
                                } else if (latestOnCustomLongPress != null) {
                                    longPressJob = scope.launch {
                                        delay(latestDelayMs)
                                        longPressTriggered = true
                                        latestOnCustomLongPress?.invoke()
                                    }
                                } else if (lpDigit != null) {
                                    longPressJob = scope.launch {
                                        delay(latestDelayMs)
                                        longPressTriggered = true
                                        longPressDigitActive = true
                                    }
                                } else if (altList.isNotEmpty()) {
                                    longPressJob = scope.launch {
                                        delay(latestDelayMs)
                                        longPressTriggered = true
                                        showAltMenu = true
                                    }
                                }
                            }

                            PointerEventType.Move -> {
                                val x = event.changes.firstOrNull()?.position?.x ?: pressStartX
                                if (latestOnSwipeLeft != null && !swipedLeft && isPressed && (pressStartX - x) >= swipeLeftThresholdPx) {
                                    swipedLeft = true
                                    longPressTriggered = true
                                    longPressJob?.cancel()
                                    longPressJob = null
                                    if (repeatActive) {
                                        repeatActive = false
                                        latestOnRepeatEnd?.invoke()
                                    }
                                    latestOnSwipeLeft?.invoke()
                                } else if (showAltMenu && altList.isNotEmpty()) {
                                    val normalized = ((x + altMenuWidthPx / 2f) / altMenuWidthPx).coerceIn(0f, 0.999f)
                                    selectedAltIndex = (normalized * altList.size).toInt()
                                        .coerceIn(0, altList.lastIndex)
                                }
                            }

                            PointerEventType.Release -> {
                                longPressJob?.cancel()
                                longPressJob = null
                                isPressed = false
                                if (swipedLeft) {
                                    swipedLeft = false
                                } else if (repeatActive) {
                                    repeatActive = false
                                    latestOnRepeatEnd?.invoke()
                                } else if (longPressDigitActive && lpDigit != null) {
                                    longPressDigitActive = false
                                    latestOnTrigger(lpDigit)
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

            val hint = altHintOverride ?: longPressDigit ?: if (alternates.isNotEmpty() && variant == KeyVariant.DEFAULT) alternates.first() else null
            if (showAltHints && hint != null) {
                Text(
                    text = hint,
                    color = textColor.copy(alpha = 0.5f),
                    fontSize = 8.sp,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(top = 2.dp, end = 4.dp),
                )
            }
        }

        // Floating Key Popup Preview (also displays held top-row digit)
        val activePopupText = if (longPressDigitActive && longPressDigit != null) longPressDigit else popupText
        if (isPressed && (showPopup || longPressDigitActive) && activePopupText != null && !showAltMenu) {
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
                        .border(1.dp, if (longPressDigitActive) theme.accentFace else theme.popupBorder, RoundedCornerShape(10.dp))
                        .padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(
                        text = activePopupText,
                        color = if (longPressDigitActive) theme.accentFace else theme.popupText,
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
    val theme = KeyboardThemes.forSkinId(settings.skinId)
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
                                        text = "\$label: \${if (isOn) "ON" else "OFF"}",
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
                                        text = clip.text.replace("\\n", " ").trim(),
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
                                key("np-\$rIdx-\$numKey") {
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
                                key("num-\$num") {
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
                            key("\$activeLayer-\${settings.layoutVariant}-r1-\$raw") {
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
                            key("\$activeLayer-\${settings.layoutVariant}-r2-\$raw") {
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
                                label = if (activeLayer == KeyboardLayer.SYMBOLS) "=\\\\<" else "?123",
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
                            key("\$activeLayer-\${settings.layoutVariant}-r3-\$raw") {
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
    fun setShowAltHints(show: Boolean) = viewModelScope.launch { prefsRepo.setShowAltHints(show) }
    fun setShowNumberRow(show: Boolean) = viewModelScope.launch { prefsRepo.setShowNumberRow(show) }
    fun setShowSuggestions(enabled: Boolean) = viewModelScope.launch { prefsRepo.setShowSuggestions(enabled) }
    fun setSpellCheckEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSpellCheckEnabled(enabled) }
    fun setAutoCorrect(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoCorrect(enabled) }
    fun setAutoCapitalize(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoCapitalize(enabled) }
    fun setDoubleSpacePeriod(enabled: Boolean) = viewModelScope.launch { prefsRepo.setDoubleSpacePeriod(enabled) }
    fun setAutoSpaceAfterPunctuation(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAutoSpaceAfterPunctuation(enabled) }
    fun setEmojiButtonEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setEmojiButtonEnabled(enabled) }
    fun setCursorScrubEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setCursorScrubEnabled(enabled) }
    fun setIncognitoMode(enabled: Boolean) = viewModelScope.launch { prefsRepo.setIncognitoMode(enabled) }
    fun setToolbarCollapsed(collapsed: Boolean) = viewModelScope.launch { prefsRepo.setToolbarCollapsed(collapsed) }
    fun setVoiceButtonEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setVoiceButtonEnabled(enabled) }
    fun setAiPredictionsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAiPredictionsEnabled(enabled) }
    fun setAiWritingAssistEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setAiWritingAssistEnabled(enabled) }
    fun setEmojiSuggestionsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setEmojiSuggestionsEnabled(enabled) }
    fun setSmartWritingEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setSmartWritingEnabled(enabled) }
    fun setInlineCalculatorEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setInlineCalculatorEnabled(enabled) }
    fun setTextShortcutsEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setTextShortcutsEnabled(enabled) }
    fun setReduceMotionEnabled(enabled: Boolean) = viewModelScope.launch { prefsRepo.setReduceMotionEnabled(enabled) }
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
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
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
import androidx.compose.runtime.mutableIntStateOf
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
    var activeTab by remember { mutableIntStateOf(0) }
    var testText by remember { mutableStateOf("Tap here to test your mechanical switches, emoji picker, and smart suggestions.") }
    var themeQuery by remember { mutableStateOf("") }
    var selectedCategory by remember { mutableStateOf("All") }

    val paperBg = Color(0xFFFBF9F3)
    val ink = Color(0xFF171717)
    val muted = Color(0xFF57534E)
    val crimson = Color(0xFFB92B27)
    val hairline = Color(0x18171717)

    val categories = remember {
        listOf("All") + KeyboardThemes.all.map { it.category }.distinct()
    }
    val filteredThemes = remember(themeQuery, selectedCategory) {
        val q = themeQuery.trim().lowercase()
        KeyboardThemes.all.filter { theme ->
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

        // Top Navigation Tabs: Setup & Test | Settings | Theme Studio
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(12.dp))
                .background(Color.White)
                .border(1.dp, hairline, RoundedCornerShape(12.dp))
                .padding(4.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp),
        ) {
            listOf("Setup & Test", "Settings", "Theme Studio").forEachIndexed { idx, label ->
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
                    SliderRow("Switch Volume", "\${(settings.volume * 100).toInt()}%", settings.volume, 0f..1f, crimson, viewModel::setVolume)
                    ToggleRow("Tactile Haptics", "Subtle vibration click on each keystroke", settings.hapticEnabled, ink, muted, viewModel::setHapticEnabled)
                    SliderRow("Haptic Strength", "\${(settings.hapticStrength * 100).toInt()}%", settings.hapticStrength, 0f..1f, crimson, viewModel::setHapticStrength)
                    SliderRow("Key Height", "\${settings.keyHeightDp} dp", settings.keyHeightDp.toFloat(), 42f..64f, crimson) { viewModel.setKeyHeightDp(it.toInt()) }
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
                    ToggleRow("Floating Key Popup", "Show enlarged letter bubble on press", settings.showKeyPopup, ink, muted, viewModel::setShowKeyPopup)
                    ToggleRow("Alternate Key Hints", "Show subtle secondary character hints", settings.showAltHints, ink, muted, viewModel::setShowAltHints)
                    ToggleRow("Fast Typing Mode", "Reduce key animations for lowest latency", settings.reduceMotionEnabled, ink, muted, viewModel::setReduceMotionEnabled)
                    ToggleRow("Collapse Top Toolbar", "Start minimized to a slim 10.dp pill", settings.toolbarCollapsed, ink, muted, viewModel::setToolbarCollapsed)
                    ToggleRow("Incognito Mode", "Pause clipboard history and prediction learning", settings.incognitoMode, ink, muted, viewModel::setIncognitoMode)
                }
            }

            else -> {
                // Separate Theme Studio Tab (all 54 skins with search & category filters)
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
                        text = "Theme Studio · \${KeyboardThemes.all.size} Skins",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold,
                        color = ink,
                    )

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
                                Text("\${theme.category} · \${theme.eraLabel}", fontSize = 11.sp, color = muted)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.deckBg).border(1.dp, hairline, CircleShape))
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.keyFace).border(1.dp, hairline, CircleShape))
                                Box(Modifier.size(16.dp).clip(CircleShape).background(theme.accentFace))
                            }
                        }
                    }
                }
            }
        }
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
`,
  },
];
