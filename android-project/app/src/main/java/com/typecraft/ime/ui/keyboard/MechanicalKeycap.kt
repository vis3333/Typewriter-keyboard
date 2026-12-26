package com.typecraft.ime.ui.keyboard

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
                                val firstChange = event.changes.firstOrNull()
                                if (firstChange?.isConsumed == true) {
                                    longPressJob?.cancel()
                                    longPressJob = null
                                    isPressed = false
                                    showAltMenu = false
                                    longPressDigitActive = false
                                    longPressTriggered = true
                                    continue
                                }
                                val x = firstChange?.position?.x ?: pressStartX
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
                                val wasConsumed = event.changes.firstOrNull()?.isConsumed == true
                                longPressJob?.cancel()
                                longPressJob = null
                                isPressed = false
                                if (wasConsumed) {
                                    showAltMenu = false
                                    longPressDigitActive = false
                                    longPressTriggered = false
                                    swipedLeft = false
                                    if (repeatActive) {
                                        repeatActive = false
                                        latestOnRepeatEnd?.invoke()
                                    }
                                } else if (swipedLeft) {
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
