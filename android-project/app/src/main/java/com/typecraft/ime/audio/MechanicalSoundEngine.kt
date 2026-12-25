package com.typecraft.ime.audio

import android.content.Context
import android.media.AudioAttributes
import android.media.SoundPool
import com.typecraft.ime.R
import com.typecraft.ime.data.SoundProfile
import kotlin.random.Random

enum class KeyAudioKind {
    LETTER,
    SPACE,
    BACKSPACE,
    RETURN,
}

class MechanicalSoundEngine(context: Context) {

    private val soundPool: SoundPool
    private val loadedIds = mutableSetOf<Int>()

    private val remingtonKeyId: Int
    private val remingtonSpaceId: Int
    private val remingtonReturnId: Int
    private val remingtonBellId: Int
    private val mxBlueKeyId: Int
    private val mxBlueSpaceId: Int
    private val thockKeyId: Int
    private val thockSpaceId: Int

    init {
        val attributes = AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
            .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
            .build()

        soundPool = SoundPool.Builder()
            .setMaxStreams(8)
            .setAudioAttributes(attributes)
            .build()

        soundPool.setOnLoadCompleteListener { _, sampleId, status ->
            if (status == 0) {
                loadedIds.add(sampleId)
            }
        }

        remingtonKeyId = soundPool.load(context, R.raw.remington_key, 1)
        remingtonSpaceId = soundPool.load(context, R.raw.remington_space, 1)
        remingtonReturnId = soundPool.load(context, R.raw.remington_return, 1)
        remingtonBellId = soundPool.load(context, R.raw.remington_bell, 1)
        mxBlueKeyId = soundPool.load(context, R.raw.mx_blue_key, 1)
        mxBlueSpaceId = soundPool.load(context, R.raw.mx_blue_space, 1)
        thockKeyId = soundPool.load(context, R.raw.thock_key, 1)
        thockSpaceId = soundPool.load(context, R.raw.thock_space, 1)
    }

    fun play(
        profile: SoundProfile,
        kind: KeyAudioKind,
        volume: Float,
        enabled: Boolean,
    ) {
        if (!enabled || profile == SoundProfile.SILENT || volume <= 0.01f) return

        val sampleId = when (profile) {
            SoundProfile.REMINGTON -> when (kind) {
                KeyAudioKind.RETURN -> remingtonReturnId
                KeyAudioKind.SPACE, KeyAudioKind.BACKSPACE -> remingtonSpaceId
                KeyAudioKind.LETTER -> remingtonKeyId
            }
            SoundProfile.MX_BLUE -> when (kind) {
                KeyAudioKind.LETTER -> mxBlueKeyId
                else -> mxBlueSpaceId
            }
            SoundProfile.CREAMY_THOCK -> when (kind) {
                KeyAudioKind.LETTER -> thockKeyId
                else -> thockSpaceId
            }
            SoundProfile.SILENT -> return
        }

        if (!loadedIds.contains(sampleId)) return

        val kindGain = when (kind) {
            KeyAudioKind.BACKSPACE -> 0.85f
            KeyAudioKind.SPACE -> 1.0f
            KeyAudioKind.RETURN -> 0.96f
            KeyAudioKind.LETTER -> 0.92f
        }
        val finalVolume = (volume * kindGain).coerceIn(0f, 1f)

        // Subtle organic pitch variation (0.95f..1.05f) for realistic rapid typing
        val playbackRate = if (profile == SoundProfile.REMINGTON && kind == KeyAudioKind.RETURN) {
            1.0f
        } else {
            0.95f + Random.nextFloat() * 0.10f
        }

        soundPool.play(sampleId, finalVolume, finalVolume, 1, 0, playbackRate)
    }

    fun playMarginBell(volume: Float, enabled: Boolean) {
        if (!enabled || volume <= 0.01f || !loadedIds.contains(remingtonBellId)) return
        val v = (volume * 0.7f).coerceIn(0f, 1f)
        soundPool.play(remingtonBellId, v, v, 2, 0, 1.0f)
    }

    fun release() {
        soundPool.release()
    }
}
