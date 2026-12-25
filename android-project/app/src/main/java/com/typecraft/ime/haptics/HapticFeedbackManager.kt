package com.typecraft.ime.haptics

import android.content.Context
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager

enum class HapticKind {
    TICK,
    CLICK,
    HEAVY,
}

class HapticFeedbackManager(context: Context) {

    private val vibrator: Vibrator? = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
        val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager
        manager?.defaultVibrator
    } else {
        @Suppress("DEPRECATION")
        context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
    }

    fun perform(kind: HapticKind, enabled: Boolean, strength: Float) {
        if (!enabled || strength <= 0.02f) return
        val v = vibrator ?: return
        if (!v.hasVibrator()) return

        val clamped = strength.coerceIn(0f, 1f)
        val effect = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            when {
                kind == HapticKind.TICK ->
                    VibrationEffect.createPredefined(VibrationEffect.EFFECT_TICK)
                // When user sets extreme low/high strength and device supports amplitude control, scale cleanly
                v.hasAmplitudeControl() && (clamped < 0.85f) -> {
                    val durationMs = if (kind == HapticKind.HEAVY) 18L else 10L
                    val minAmp = if (kind == HapticKind.HEAVY) 95 else 55
                    val maxAmp = if (kind == HapticKind.HEAVY) 255 else 210
                    val amp = (minAmp + (maxAmp - minAmp) * clamped).toInt().coerceIn(1, 255)
                    VibrationEffect.createOneShot(durationMs, amp)
                }
                kind == HapticKind.HEAVY -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_HEAVY_CLICK)
                else -> VibrationEffect.createPredefined(VibrationEffect.EFFECT_CLICK)
            }
        } else {
            val durationMs = when (kind) {
                HapticKind.TICK -> 5L
                HapticKind.HEAVY -> (10 + 14 * clamped).toLong()
                HapticKind.CLICK -> (6 + 9 * clamped).toLong()
            }
            val amp = if (v.hasAmplitudeControl()) {
                val minAmp = if (kind == HapticKind.TICK) 35 else 50
                (minAmp + (255 - minAmp) * clamped).toInt().coerceIn(1, 255)
            } else {
                VibrationEffect.DEFAULT_AMPLITUDE
            }
            VibrationEffect.createOneShot(durationMs, amp)
        }

        v.vibrate(effect)
    }
}
